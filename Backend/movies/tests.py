import json
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import Client, TestCase


class AccountAuthTests(TestCase):
    def test_email_signup_creates_session_and_session_endpoint_reports_user(self):
        response = self.client.post(
            "/api/auth/signup/",
            data=json.dumps({"name": "Ayan User", "email": "ayan@example.com", "password": "Cinema-night!2048"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)


        self.assertTrue(response.json()["authenticated"])
        self.assertEqual(response.json()["user"]["email"], "ayan@example.com")
        session = self.client.get("/api/auth/session/")
        self.assertTrue(session.json()["authenticated"])
        self.assertEqual(session.json()["user"]["name"], "Ayan User")

    def test_email_login_rejects_wrong_password_and_accepts_correct_password(self):
        User.objects.create_user(username="ayan@example.com", email="ayan@example.com", password="Cinema-night!2048")
        body = json.dumps({"email": "ayan@example.com", "password": "wrong-password"})
        self.assertEqual(self.client.post("/api/auth/login/", body, content_type="application/json").status_code, 401)
        body = json.dumps({"email": "ayan@example.com", "password": "Cinema-night!2048"})
        response = self.client.post("/api/auth/login/", body, content_type="application/json")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["authenticated"])

    def test_signup_requires_minimum_length_uppercase_and_special_symbol(self):
        invalid_passwords = [
            "ShortA!",
            "lowercase1!",
            "Uppercase123",
        ]
        for index, password in enumerate(invalid_passwords):
            with self.subTest(password=password):
                response = self.client.post(
                    "/api/auth/signup/",
                    data=json.dumps({
                        "name": "Ayan User",
                        "email": f"weak{index}@example.com",
                        "password": password,
                    }),
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 400)
                self.assertNotIn(password, response.json()["detail"])

    def test_auth_responses_are_not_cacheable(self):
        response = self.client.get("/api/auth/session/")
        self.assertIn("no-store", response["Cache-Control"])

    def test_signed_in_profile_updates_persist_to_account(self):
        self.client.post(
            "/api/auth/signup/",
            data=json.dumps({"name": "Ayan User", "email": "ayan@example.com", "password": "Cinema-night!2048"}),
            content_type="application/json",
        )
        response = self.client.put(
            "/api/auth/profile/",
            data=json.dumps({"name": "Ayan Movzen", "email": "ayan.new@example.com", "phone": "+1 555 123 4567"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["user"]["name"], "Ayan Movzen")
        self.assertEqual(response.json()["user"]["email"], "ayan.new@example.com")
        self.assertEqual(response.json()["user"]["phone"], "+1 555 123 4567")
        self.assertTrue(User.objects.filter(username="ayan.new@example.com", email="ayan.new@example.com").exists())
        self.assertEqual(self.client.get("/api/auth/session/").json()["user"]["phone"], "+1 555 123 4567")

    def test_profile_update_rejects_invalid_phone_number(self):
        user = User.objects.create_user(username="ayan@example.com", email="ayan@example.com", password="Cinema-night!2048")
        self.client.force_login(user)
        response = self.client.put(
            "/api/auth/profile/",
            data=json.dumps({"name": "Ayan User", "email": "ayan@example.com", "phone": "not-a-phone"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)

    def test_mutating_auth_endpoint_requires_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        body = json.dumps({"name": "Ayan User", "email": "ayan@example.com", "password": "Cinema-night!2048"})
        self.assertEqual(client.post("/api/auth/signup/", body, content_type="application/json").status_code, 403)
        client.get("/api/auth/session/")
        token = client.cookies["csrftoken"].value
        response = client.post("/api/auth/signup/", body, content_type="application/json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 201)
        profile = json.dumps({"name": "Ayan User", "email": "ayan@example.com", "phone": "+1 555 123 4567"})
        token = client.cookies["csrftoken"].value
        self.assertEqual(client.put("/api/auth/profile/", profile, content_type="application/json").status_code, 403)
        self.assertEqual(client.put("/api/auth/profile/", profile, content_type="application/json", HTTP_X_CSRFTOKEN=token).status_code, 200)


class FilmmakerSearchTests(TestCase):
    @patch("movies.views._tmdb")
    def test_people_search_uses_tmdb_person_search(self, tmdb):
        tmdb.return_value = {"page": 1, "results": [{"id": 525, "name": "Christopher Nolan", "known_for_department": "Directing"}]}
        response = self.client.get("/api/people/search/?query=Christopher%20Nolan")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["results"][0]["id"], 525)
        tmdb.assert_called_once_with("/search/person", {
            "query": "Christopher Nolan",
            "include_adult": "false",
            "page": 1,
        })

    @patch("movies.views._tmdb")
    def test_people_search_with_short_query_returns_empty_results(self, tmdb):
        response = self.client.get("/api/people/search/?query=n")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["results"], [])
        tmdb.assert_not_called()


class CatalogPaginationTests(TestCase):
    @staticmethod
    def paged_tmdb(path, params=None):
        if path == "/genre/movie/list":
            return {"genres": []}
        source_page = int((params or {}).get("page", 1))
        first_id = (source_page - 1) * 20 + 1
        return {
            "page": source_page,
            "results": [{"id": item_id, "title": f"Movie {item_id}"} for item_id in range(first_id, first_id + 20)],
            "total_pages": 500,
            "total_results": 25000,
        }

    @patch("movies.views._tmdb")
    def test_movie_catalog_composes_thirty_results_from_twenty_item_pages(self, tmdb):
        tmdb.side_effect = self.paged_tmdb
        response = self.client.get("/api/movies/discover/?page=1")
        payload = response.json()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(payload["results"]), 30)
        self.assertEqual([payload["results"][0]["id"], payload["results"][-1]["id"]], [1, 30])
        self.assertEqual(payload["total_results"], 10000)
        self.assertEqual(payload["total_pages"], 334)
        self.assertIn(("/discover/movie", "2"), [(call.args[0], str(call.args[1]["page"])) for call in tmdb.call_args_list if call.args[0] == "/discover/movie"])

    @patch("movies.views._tmdb")
    def test_last_movie_catalog_page_stops_at_tmdb_page_500(self, tmdb):
        tmdb.side_effect = self.paged_tmdb
        response = self.client.get("/api/movies/discover/?page=334")
        payload = response.json()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(payload["results"]), 10)
        self.assertEqual([item["id"] for item in payload["results"]], list(range(9991, 10001)))
        self.assertEqual(payload["total_pages"], 334)

    @patch("movies.views._tmdb")
    def test_movie_catalog_rejects_pages_beyond_upstream_limit(self, tmdb):
        response = self.client.get("/api/movies/discover/?page=335")
        self.assertEqual(response.status_code, 400)
        tmdb.assert_not_called()

    @patch("movies.views._tmdb")
    def test_series_catalog_uses_tv_discover_and_adds_tv_genre_names(self, tmdb):
        def tv_response(path, params=None):
            if path == "/genre/tv/list":
                return {"genres": [{"id": 18, "name": "Drama"}]}
            source_page = int((params or {}).get("page", 1))
            first_id = (source_page - 1) * 20 + 1
            return {
                "page": source_page,
                "results": [{"id": item_id, "name": f"Series {item_id}", "genre_ids": [18]} for item_id in range(first_id, first_id + 20)],
                "total_pages": 500,
                "total_results": 12000,
            }

        tmdb.side_effect = tv_response
        response = self.client.get("/api/series/?view=popular&genre=18&page=1")
        payload = response.json()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(payload["results"]), 30)
        self.assertEqual(payload["results"][0]["genre_names"], ["Drama"])
        self.assertEqual(payload["total_results"], 10000)
        source_pages = [call.args[1]["page"] for call in tmdb.call_args_list if call.args[0] == "/discover/tv"]
        self.assertEqual(source_pages, [1, 2])
