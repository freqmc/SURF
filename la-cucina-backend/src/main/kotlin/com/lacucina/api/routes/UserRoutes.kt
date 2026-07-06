package com.lacucina.api.routes

import com.lacucina.data.dto.ApiResponse
import com.lacucina.data.dto.UpdateUserRequest
import com.lacucina.data.dto.UserDto
import com.lacucina.domain.service.UserService
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.jwt.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.koin.ktor.ext.inject

fun Route.userRoutes() {
    val userService: UserService by inject()

    authenticate("auth-jwt") {
        route("/users") {
            
            get("/me") {
                val principal = call.principal<JWTPrincipal>()
                val userId = principal?.payload?.getClaim("userId")?.asString()
                
                if (userId == null) {
                    call.respond(
                        HttpStatusCode.Unauthorized,
                        ApiResponse<UserDto>(success = false, error = "Invalid token")
                    )
                    return@get
                }

                try {
                    val user = userService.getUserById(userId)
                    if (user != null) {
                        call.respond(
                            HttpStatusCode.OK,
                            ApiResponse(success = true, data = user)
                        )
                    } else {
                        call.respond(
                            HttpStatusCode.NotFound,
                            ApiResponse<UserDto>(success = false, error = "User with id $userId not found in database")
                        )
                    }
                } catch (e: Exception) {
                    // ✅ ПОКАЗЫВАЕМ РЕАЛЬНУЮ ОШИБКУ ДЛЯ ДИАГНОСТИКИ
                    val errorMessage = "${e::class.simpleName}: ${e.message}"
                    call.application.environment.log.error("Error fetching user profile: $errorMessage", e)
                    call.respond(
                        HttpStatusCode.InternalServerError,
                        ApiResponse<UserDto>(success = false, error = errorMessage)
                    )
                }
            }

            patch("/me") {
                val principal = call.principal<JWTPrincipal>()
                val userId = principal?.payload?.getClaim("userId")?.asString()
                
                if (userId == null) {
                    call.respond(
                        HttpStatusCode.Unauthorized,
                        ApiResponse<UserDto>(success = false, error = "Invalid token")
                    )
                    return@patch
                }

                try {
                    val request = call.receive<UpdateUserRequest>()
                    val updatedUser = userService.updateUser(userId, request)
                    
                    if (updatedUser != null) {
                        call.respond(
                            HttpStatusCode.OK,
                            ApiResponse(success = true, data = updatedUser)
                        )
                    } else {
                        call.respond(
                            HttpStatusCode.NotFound,
                            ApiResponse<UserDto>(success = false, error = "User not found")
                        )
                    }
                } catch (e: Exception) {
                    val errorMessage = "${e::class.simpleName}: ${e.message}"
                    call.application.environment.log.error("Error updating user profile: $errorMessage", e)
                    call.respond(
                        HttpStatusCode.BadRequest,
                        ApiResponse<UserDto>(success = false, error = errorMessage)
                    )
                }
            }
        }
    }
}
