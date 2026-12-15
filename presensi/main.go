package main

import (
	"encoding/csv"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

type Member struct {
	ID       int    `json:"id"`
	Code     string `json:"code"`
	Name     string `json:"name"`
	Division string `json:"division"`
	Position string `json:"position"`
}

type EventState struct {
	Code     string            `json:"code"`
	Title    string            `json:"title"`
	StartsAt string            `json:"starts_at"`
	SyncedAt string            `json:"synced_at"`
	Members  map[string]Member `json:"members"`
	Records  map[string]string `json:"records"`
}

type Store struct {
	mu     sync.RWMutex
	path   string
	Events map[string]*EventState `json:"events"`
}

type server struct {
	store   *Store
	token   string
	started time.Time
	logger  *log.Logger
}

func newStore(path string) *Store {
	return &Store{path: path, Events: map[string]*EventState{}}
}

func (s *Store) load() error {
	raw, err := os.ReadFile(s.path)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil
		}
		return err
	}
	var disk struct {
		Events map[string]*EventState `json:"events"`
	}
	if err := json.Unmarshal(raw, &disk); err != nil {
		return err
	}
	if disk.Events != nil {
		s.Events = disk.Events
	}
	for _, event := range s.Events {
		if event.Members == nil {
			event.Members = map[string]Member{}
		}
		if event.Records == nil {
			event.Records = map[string]string{}
		}
	}
	return nil
}

func (s *Store) saveLocked() error {
	if err := os.MkdirAll(filepath.Dir(s.path), 0o755); err != nil {
		return err
	}
	raw, err := json.MarshalIndent(struct {
		Events map[string]*EventState `json:"events"`
	}{Events: s.Events}, "", "  ")
	if err != nil {
		return err
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, raw, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, s.path)
}

func (s *Store) save() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.saveLocked()
}

func normalize(code string) string {
	return strings.ToUpper(strings.TrimSpace(code))
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, map[string]string{"error": code, "message": message})
}

func (s *server) requireToken(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if s.token != "" && r.Header.Get("X-Service-Token") != s.token {
			writeError(w, http.StatusUnauthorized, "unauthorized", "Token layanan tidak valid.")
			return
		}
		next(w, r)
	}
}

func (s *server) health(w http.ResponseWriter, _ *http.Request) {
	s.store.mu.RLock()
	total := len(s.store.Events)
	s.store.mu.RUnlock()
	writeJSON(w, http.StatusOK, map[string]any{
		"status":   "ok",
		"service":  "presensi-kabinet-aksara",
		"events":   total,
		"uptime_s": int(time.Since(s.started).Seconds()),
		"time":     time.Now().Format(time.RFC3339),
	})
}

type rosterRequest struct {
	Event struct {
		Code     string `json:"code"`
		Title    string `json:"title"`
		StartsAt string `json:"starts_at"`
	} `json:"event"`
	Members []Member `json:"members"`
}

func (s *server) syncRoster(w http.ResponseWriter, r *http.Request) {
	var payload rosterRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 2<<20)).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid_json", "Body JSON tidak valid.")
		return
	}
	code := normalize(payload.Event.Code)
	if code == "" {
		writeError(w, http.StatusBadRequest, "invalid_event", "Kode agenda wajib diisi.")
		return
	}

	s.store.mu.Lock()
	defer s.store.mu.Unlock()

	event, ok := s.store.Events[code]
	if !ok {
		event = &EventState{Code: code, Members: map[string]Member{}, Records: map[string]string{}}
		s.store.Events[code] = event
	}
	event.Title = payload.Event.Title
	event.StartsAt = payload.Event.StartsAt
	event.SyncedAt = time.Now().Format(time.RFC3339)
	event.Members = make(map[string]Member, len(payload.Members))
	for _, member := range payload.Members {
		member.Code = normalize(member.Code)
		if member.Code == "" {
			continue
		}
		event.Members[member.Code] = member
	}

	if err := s.store.saveLocked(); err != nil {
		writeError(w, http.StatusInternalServerError, "save_failed", "Gagal menyimpan data presensi.")
		return
	}

	// Buang catatan untuk anggota yang sudah tidak ada di roster.
	for code := range event.Records {
		if _, exists := event.Members[code]; !exists {
			delete(event.Records, code)
		}
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"event_code": event.Code,
		"roster":     len(event.Members),
		"checked_in": len(event.Records),
		"synced_at":  event.SyncedAt,
	})
}

type checkinRequest struct {
	EventCode  string `json:"event_code"`
	MemberCode string `json:"member_code"`
	Method     string `json:"method"`
}

func (s *server) checkin(w http.ResponseWriter, r *http.Request) {
	var payload checkinRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 32<<10)).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid_json", "Body JSON tidak valid.")
		return
	}
	eventCode := normalize(payload.EventCode)
	memberCode := normalize(payload.MemberCode)
	if eventCode == "" || memberCode == "" {
		writeError(w, http.StatusBadRequest, "invalid_input", "Kode agenda dan kode anggota wajib diisi.")
		return
	}

	s.store.mu.Lock()
	defer s.store.mu.Unlock()

	event, ok := s.store.Events[eventCode]
	if !ok || len(event.Members) == 0 {
		writeError(w, http.StatusNotFound, "event_not_found", "Roster agenda belum disinkronkan.")
		return
	}
	member, ok := event.Members[memberCode]
	if !ok {
		writeError(w, http.StatusNotFound, "member_not_found", "Kode anggota tidak ada di roster agenda ini.")
		return
	}

	if existing, already := event.Records[memberCode]; already {
		writeJSON(w, http.StatusOK, map[string]any{
			"ok":            true,
			"duplicate":     true,
			"member":        member,
			"checked_in_at": existing,
			"roster":        len(event.Members),
			"checked_in":    len(event.Records),
		})
		return
	}

	stamp := time.Now().Format(time.RFC3339)
	event.Records[memberCode] = stamp
	if err := s.store.saveLocked(); err != nil {
		delete(event.Records, memberCode)
		writeError(w, http.StatusInternalServerError, "save_failed", "Gagal menyimpan kehadiran.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"ok":            true,
		"duplicate":     false,
		"member":        member,
		"checked_in_at": stamp,
		"roster":        len(event.Members),
		"checked_in":    len(event.Records),
	})
}

type divisionStat struct {
	Division  string `json:"division"`
	CheckedIn int    `json:"checked_in"`
	Total     int    `json:"total"`
}

func statsFor(event *EventState) map[string]any {
	byDivision := map[string]*divisionStat{}
	for _, member := range event.Members {
		division := member.Division
		if division == "" {
			division = "Pengurus inti"
		}
		stat, ok := byDivision[division]
		if !ok {
			stat = &divisionStat{Division: division}
			byDivision[division] = stat
		}
		stat.Total++
		if _, present := event.Records[member.Code]; present {
			stat.CheckedIn++
		}
	}

	list := make([]divisionStat, 0, len(byDivision))
	for _, stat := range byDivision {
		list = append(list, *stat)
	}
	sort.Slice(list, func(i, j int) bool { return list[i].Division < list[j].Division })

	percent := 0.0
	if len(event.Members) > 0 {
		percent = float64(len(event.Records)) / float64(len(event.Members)) * 100
	}

	return map[string]any{
		"event_code":  event.Code,
		"title":       event.Title,
		"roster":      len(event.Members),
		"checked_in":  len(event.Records),
		"percent":     float64(int(percent*10)) / 10,
		"by_division": list,
	}
}

func (s *server) eventStats(w http.ResponseWriter, r *http.Request) {
	code := normalize(r.PathValue("code"))

	s.store.mu.RLock()
	event, ok := s.store.Events[code]
	if ok {
		defer s.store.mu.RUnlock()
		writeJSON(w, http.StatusOK, statsFor(event))
		return
	}
	s.store.mu.RUnlock()
	writeError(w, http.StatusNotFound, "event_not_found", "Agenda belum disinkronkan ke layanan presensi.")
}

type record struct {
	MemberID    int    `json:"member_id"`
	Code        string `json:"code"`
	Name        string `json:"name"`
	Division    string `json:"division"`
	Position    string `json:"position"`
	CheckedInAt string `json:"checked_in_at"`
}

func recordsFor(event *EventState) []record {
	list := make([]record, 0, len(event.Records))
	for code, stamp := range event.Records {
		member, ok := event.Members[code]
		if !ok {
			continue
		}
		list = append(list, record{
			MemberID:    member.ID,
			Code:        member.Code,
			Name:        member.Name,
			Division:    member.Division,
			Position:    member.Position,
			CheckedInAt: stamp,
		})
	}
	sort.Slice(list, func(i, j int) bool { return list[i].CheckedInAt > list[j].CheckedInAt })
	return list
}

func (s *server) eventRecords(w http.ResponseWriter, r *http.Request) {
	code := normalize(r.PathValue("code"))

	s.store.mu.RLock()
	defer s.store.mu.RUnlock()

	event, ok := s.store.Events[code]
	if !ok {
		writeError(w, http.StatusNotFound, "event_not_found", "Agenda belum disinkronkan ke layanan presensi.")
		return
	}
	payload := statsFor(event)
	payload["records"] = recordsFor(event)
	writeJSON(w, http.StatusOK, payload)
}

func (s *server) eventExport(w http.ResponseWriter, r *http.Request) {
	code := normalize(r.PathValue("code"))

	s.store.mu.RLock()
	defer s.store.mu.RUnlock()

	event, ok := s.store.Events[code]
	if !ok {
		writeError(w, http.StatusNotFound, "event_not_found", "Agenda belum disinkronkan ke layanan presensi.")
		return
	}

	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="presensi-%s.csv"`, code))
	writer := csv.NewWriter(w)
	_ = writer.Write([]string{"kode", "nama", "divisi", "jabatan", "waktu_hadir"})
	for _, row := range recordsFor(event) {
		_ = writer.Write([]string{row.Code, row.Name, row.Division, row.Position, row.CheckedInAt})
	}
	writer.Flush()
}

func (s *server) undoCheckin(w http.ResponseWriter, r *http.Request) {
	code := normalize(r.PathValue("code"))
	memberID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid_member", "ID anggota tidak valid.")
		return
	}

	s.store.mu.Lock()
	defer s.store.mu.Unlock()

	event, ok := s.store.Events[code]
	if !ok {
		writeError(w, http.StatusNotFound, "event_not_found", "Agenda belum disinkronkan ke layanan presensi.")
		return
	}

	removed := false
	for memberCode, member := range event.Members {
		if member.ID == memberID {
			if _, exists := event.Records[memberCode]; exists {
				delete(event.Records, memberCode)
				removed = true
			}
			break
		}
	}
	if !removed {
		writeError(w, http.StatusNotFound, "record_not_found", "Tidak ada catatan kehadiran yang bisa dibatalkan.")
		return
	}
	if err := s.store.saveLocked(); err != nil {
		writeError(w, http.StatusInternalServerError, "save_failed", "Gagal menyimpan perubahan.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "checked_in": len(event.Records)})
}

func (s *server) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", s.health)
	mux.HandleFunc("POST /v1/roster", s.requireToken(s.syncRoster))
	mux.HandleFunc("POST /v1/checkin", s.requireToken(s.checkin))
	mux.HandleFunc("GET /v1/events/{code}/stats", s.requireToken(s.eventStats))
	mux.HandleFunc("GET /v1/events/{code}/records", s.requireToken(s.eventRecords))
	mux.HandleFunc("GET /v1/events/{code}/export", s.requireToken(s.eventExport))
	mux.HandleFunc("DELETE /v1/events/{code}/checkin/{id}", s.requireToken(s.undoCheckin))

	return mux
}

func newServer(dataFile, token string) *server {
	store := newStore(dataFile)
	if err := store.load(); err != nil {
		log.Printf("peringatan: gagal memuat %s: %v (memulai dengan data kosong)", dataFile, err)
	}
	return &server{store: store, token: token, started: time.Now(), logger: log.Default()}
}

func main() {
	port := getenv("PORT", "8081")
	dataFile := getenv("DATA_FILE", "./data/presensi.json")
	token := getenv("PRESENSI_TOKEN", "aksara-dev-token")

	srv := newServer(dataFile, token)

	httpServer := &http.Server{
		Addr:              ":" + port,
		Handler:           srv.routes(),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("layanan presensi berjalan di http://127.0.0.1:%s (data: %s)", port, dataFile)
	if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}

func getenv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
