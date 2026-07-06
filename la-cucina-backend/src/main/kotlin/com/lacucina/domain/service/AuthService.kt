package com.lacucina.domain.service

import com.lacucina.data.dto.AuthResponse
import com.lacucina.data.dto.LoginRequest
import com.lacucina.data.dto.RegisterRequest
import com.lacucina.domain.enums.LoyaltyStatus
import com.lacucina.domain.model.User
import com.lacucina.domain.repository.UserRepository
import com.lacucina.utils.JwtConfig
import com.lacucina.utils.PasswordHasher
import com.lacucina.utils.PhoneUtils
import kotlinx.datetime.Clock
import java.util.*

class AuthService(
    private val userRepository: UserRepository
) {
    suspend fun register(request: RegisterRequest): AuthResponse {
        // Нормализуем телефон перед сохранением
        val normalizedPhone = PhoneUtils.normalize(request.phone)
        
        val existingUser = userRepository.findByPhone(normalizedPhone)
        if (existingUser != null) {
            throw IllegalArgumentException("Пользователь с таким телефоном уже существует")
        }

        val existingByEmail = userRepository.findByEmail(request.email)
        if (existingByEmail != null) {
            throw IllegalArgumentException("Пользователь с таким email уже существует")
        }

        val user = User(
            id = UUID.randomUUID().toString(),
            name = request.name,
            phone = normalizedPhone,
            email = request.email,
            passwordHash = PasswordHasher.hash(request.password),
            allergies = "",
            loyaltyStatus = LoyaltyStatus.REGULAR, // ✅ ИСПРАВЛЕНО: используем enum
            visitCount = 0,
            totalSpent = 0,
            memberSince = Clock.System.now(),
            createdAt = Clock.System.now(),
            updatedAt = Clock.System.now()
        )

        val createdUser = userRepository.create(user)
        
        return AuthResponse(
            accessToken = JwtConfig.generateAccessToken(createdUser.id),
            refreshToken = JwtConfig.generateRefreshToken(createdUser.id),
            userId = createdUser.id
        )
    }

    suspend fun login(request: LoginRequest): AuthResponse {
        // Нормализуем телефон перед поиском
        val normalizedPhone = PhoneUtils.normalize(request.phone)
        
        val user = userRepository.findByPhone(normalizedPhone)
            ?: throw IllegalArgumentException("Неверный телефон или пароль")

        if (!PasswordHasher.verify(request.password, user.passwordHash)) {
            throw IllegalArgumentException("Неверный телефон или пароль")
        }

        return AuthResponse(
            accessToken = JwtConfig.generateAccessToken(user.id),
            refreshToken = JwtConfig.generateRefreshToken(user.id),
            userId = user.id
        )
    }
}
