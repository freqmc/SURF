package com.lacucina.data.dto

import com.lacucina.domain.enums.LoyaltyStatus
import kotlinx.serialization.Serializable

@Serializable
data class UserDto(
    val id: String,
    val name: String,
    val phone: String,
    val email: String,
    val allergies: String,
    val loyaltyStatus: LoyaltyStatus,
    val visitCount: Int,
    val totalSpent: Int,
    val memberSince: String
)

@Serializable
data class UpdateProfileRequest(
    val name: String? = null,
    val phone: String? = null,
    val email: String? = null,
    val allergies: String? = null
)
