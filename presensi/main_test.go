package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
)

func TestRosterAndCheckinFlow(t *testing.T) {
	t.Parallel()

	dir := t.TempDir()
	srv := newServer(filepath.Join(dir, "presensi.json"), "rahasia")
	handler := srv.routes()

	roster := `{
		"event": {"code": "ARK-TEST1", "title": "Rapat", "starts_at": "2026-12-12T15:00:00+07:00"},
		"members": [
			{"id": 1, "code": "ARK-001", "name": "Arundhati", "division": "Pengurus inti", "position": "Ketua Umum"},
			{"id": 2, "code": "ARK-002", "name": "Bimasakti", "division": "Pengurus inti", "position": "Wakil Ketua"}
		]
	}`

	request := func(method, path, body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.Header.Set("X-Service-Token", "rahasia")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		return rec
	}

	if rec := request(http.MethodPost, "/v1/roster", roster); rec.Code != http.StatusOK {
		t.Fatalf("roster: kode %d, body %s", rec.Code, rec.Body.String())
	}

	first := request(http.MethodPost, "/v1/checkin", `{"event_code":"ark-test1","member_code":"ark-001"}`)
	if first.Code != http.StatusOK {
		t.Fatalf("checkin: kode %d, body %s", first.Code, first.Body.String())
	}
	var firstBody map[string]any
	if err := json.Unmarshal(first.Body.Bytes(), &firstBody); err != nil {
		t.Fatal(err)
	}
	if firstBody["duplicate"] != false {
		t.Fatalf("checkin pertama seharusnya bukan duplikat: %v", firstBody)
	}

	second := request(http.MethodPost, "/v1/checkin", `{"event_code":"ARK-TEST1","member_code":"ARK-001"}`)
	if second.Code != http.StatusOK {
		t.Fatalf("checkin ulang: kode %d", second.Code)
	}
	var secondBody map[string]any
	_ = json.Unmarshal(second.Body.Bytes(), &secondBody)
	if secondBody["duplicate"] != true {
		t.Fatalf("checkin ulang seharusnya duplikat: %v", secondBody)
	}

	stats := request(http.MethodGet, "/v1/events/ARK-TEST1/stats", "")
	if stats.Code != http.StatusOK {
		t.Fatalf("stats: kode %d", stats.Code)
	}
	var statsBody struct {
		Roster    int     `json:"roster"`
		CheckedIn int     `json:"checked_in"`
		Percent   float64 `json:"percent"`
	}
	_ = json.Unmarshal(stats.Body.Bytes(), &statsBody)
	if statsBody.Roster != 2 || statsBody.CheckedIn != 1 || statsBody.Percent != 50 {
		t.Fatalf("statistik tidak sesuai: %+v", statsBody)
	}

	unknown := request(http.MethodPost, "/v1/checkin", `{"event_code":"ARK-TEST1","member_code":"ARK-999"}`)
	if unknown.Code != http.StatusNotFound {
		t.Fatalf("kode asing seharusnya 404, dapat %d", unknown.Code)
	}

	unauthorized := httptest.NewRequest(http.MethodGet, "/v1/events/ARK-TEST1/stats", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, unauthorized)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("tanpa token seharusnya 401, dapat %d", rec.Code)
	}
}
