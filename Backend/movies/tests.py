import json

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

    def test_mutating_auth_endpoint_requires_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        body = json.dumps({"name": "Ayan User", "email": "ayan@example.com", "password": "Cinema-night!2048"})
        self.assertEqual(client.post("/api/auth/signup/", body, content_type="application/json").status_code, 403)
        client.get("/api/auth/session/")
        token = client.cookies["csrftoken"].value
        response = client.post("/api/auth/signup/", body, content_type="application/json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 201)
