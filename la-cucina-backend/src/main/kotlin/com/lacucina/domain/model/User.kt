package com.lacucina.domain.model
import com.lacucina.domain.enums.LoyaltyStatus
import kotlinx.datetime.Instant
data class User(val id: String, val name: String, val phone: String, val email: String,
    val passwordHash: String, val allergies: String = "", val loyaltyStatus: LoyaltyStatus = LoyaltyStatus.REGULAR,
    val visitCount: Int = 0, val totalSpent: Int = 0, val memberSince: Instant,
    val createdAt: Instant = Instant.fromEpochMilliseconds(System.currentTimeMillis()),
    val updatedAt: Instant = Instant.fromEpochMilliseconds(System.currentTimeMillis()))
