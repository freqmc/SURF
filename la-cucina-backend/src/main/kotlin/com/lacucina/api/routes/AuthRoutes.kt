package com.lacucina.api.routes

import com.lacucina.data.dto.ApiResponse
import com.lacucina.data.dto.AuthResponse
import com.lacucina.data.dto.LoginRequest
import com.lacucina.data.dto.RegisterRequest
import com.lacucina.domain.service.AuthService
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.koin.ktor.ext.inject

fun Route.authRoutes() {
    val authService: AuthService by inject()

    route("/auth") {
        post("/register") {
            try {
                val req = call.receive<RegisterRequest>()
                val response = authService.register(req)
                call.respond(HttpStatusCode.Created, ApiResponse(success = true, data = response))
            } catch (e: Exception) {
                call.respond(
                    HttpStatusCode.BadRequest,
                    ApiResponse<AuthResponse>(success = false, error = e.message ?: "Ошибка регистрации")
                )
            }
        }

        post("/login") {
            try {
                val req = call.receive<LoginRequest>()
                val response = authService.login(req)
                call.respond(HttpStatusCode.OK, ApiResponse(success = true, data = response))
            } catch (e: Exception) {
                // ✅ ИСПРАВЛЕНО: 400 Bad Request вместо 401 Unauthorized
                // Это предотвратит срабатывание interceptor'а на фронтенде
                call.respond(
                    HttpStatusCode.BadRequest,
                    ApiResponse<AuthResponse>(success = false, error = e.message ?: "Неверный телефон или пароль")
                )
            }
        }
    }
}
