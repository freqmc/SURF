package com.lacucina.data.dto
import kotlinx.serialization.Serializable
@Serializable data class RegisterRequest(val name: String, val phone: String, val email: String, val password: String)
@Serializable data class LoginRequest(val phone: String, val password: String)
@Serializable data class AuthResponse(val accessToken: String, val refreshToken: String, val userId: String)
