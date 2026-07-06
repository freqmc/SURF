package com.lacucina.domain.repository

import com.lacucina.domain.model.User

interface UserRepository {
    suspend fun findById(id: String): User?
    suspend fun findByPhone(phone: String): User?
    suspend fun findByEmail(email: String): User?
    suspend fun create(user: User): User
    suspend fun update(user: User): User
    suspend fun delete(id: String): Boolean
}
