package com.lacucina.domain.service

import com.lacucina.utils.PhoneUtils
import com.lacucina.data.dto.RegisterRequest
import com.lacucina.data.dto.UpdateUserRequest
import com.lacucina.data.dto.UserDto
import com.lacucina.domain.enums.LoyaltyStatus
import com.lacucina.domain.model.User
import com.lacucina.domain.repository.UserRepository
import com.lacucina.utils.PasswordHasher
import kotlinx.datetime.Clock
import org.slf4j.LoggerFactory
import java.util.*

class UserService(
    private val userRepository: UserRepository
) {
    private val logger = LoggerFactory.getLogger(UserService::class.java)

    suspend fun createUser(request: RegisterRequest): User {
        val existingByPhone = userRepository.findByPhone(request.phone)
        if (existingByPhone != null) {
            throw IllegalArgumentException("Пользователь с таким телефоном уже существует")
        }

        val existingByEmail = userRepository.findByEmail(request.email)
        if (existingByEmail != null) {
            throw IllegalArgumentException("Пользователь с таким email уже существует")
        }

        val user = User(
            id = UUID.randomUUID().toString(),
            name = request.name,
            phone = PhoneUtils.normalize(request.phone),            
            email = request.email,
            passwordHash = PasswordHasher.hash(request.password),
            allergies = "",
            loyaltyStatus = LoyaltyStatus.REGULAR,
            visitCount = 0,
            totalSpent = 0,
            memberSince = Clock.System.now(),
            createdAt = Clock.System.now(),
            updatedAt = Clock.System.now()
        )

        return userRepository.create(user)
    }

    suspend fun getUserById(id: String): UserDto? {
        val user = userRepository.findById(id) ?: return null
        return user.toDto()
    }

    suspend fun updateUser(userId: String, request: UpdateUserRequest): UserDto? {
        val existingUser = userRepository.findById(userId) ?: return null

        if (request.phone != null && request.phone != existingUser.phone) {
            val userWithPhone = userRepository.findByPhone(request.phone)
            if (userWithPhone != null && userWithPhone.id != userId) {
                throw IllegalArgumentException("Этот телефон уже используется")
            }
        }

        if (request.email != null && request.email != existingUser.email) {
            val userWithEmail = userRepository.findByEmail(request.email)
            if (userWithEmail != null && userWithEmail.id != userId) {
                throw IllegalArgumentException("Этот email уже используется")
            }
        }

        val updatedUser = existingUser.copy(
            name = request.name ?: existingUser.name,
            phone = request.phone ?: existingUser.phone,
            email = request.email ?: existingUser.email,
            allergies = request.allergies ?: existingUser.allergies,
            updatedAt = Clock.System.now()
        )

        userRepository.update(updatedUser)
        logger.info("User profile updated: $userId")
        
        return updatedUser.toDto()
    }

    private fun User.toDto() = UserDto(
        id = this.id,
        name = this.name,
        phone = this.phone,
        email = this.email,
        allergies = this.allergies,
        loyaltyStatus = this.loyaltyStatus,
        visitCount = this.visitCount,
        totalSpent = this.totalSpent,
        memberSince = this.memberSince.toString()
    )
}
