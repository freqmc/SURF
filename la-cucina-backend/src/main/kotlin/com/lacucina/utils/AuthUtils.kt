package com.lacucina.utils
import io.ktor.server.application.*
fun ApplicationCall.getUserIdFromToken(): String? {
    val token = request.headers["Authorization"]?.removePrefix("Bearer ") ?: return null
    return JwtConfig.verifyAccessToken(token)
}
