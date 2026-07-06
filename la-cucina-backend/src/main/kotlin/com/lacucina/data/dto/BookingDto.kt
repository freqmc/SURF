package com.lacucina.data.dto

import com.lacucina.domain.enums.BookingStatus
import com.lacucina.domain.enums.EquipmentType
import kotlinx.serialization.Serializable

@Serializable
data class CreateBookingRequest(
    val classId: String,
    val equipment: EquipmentType,
    val tempAllergies: String = ""
)

@Serializable
data class BookingDto(
    val id: String,
    val classId: String,
    val status: BookingStatus,
    val equipment: EquipmentType,
    val permanentAllergies: String,
    val tempAllergies: String,
    val totalPrice: Int,
    val cancellationReason: String?,
    val chefRating: Int?,
    val classRating: Int?,
    val ratingComment: String?,
    val createdAt: String
)

@Serializable
data class RateBookingRequest(
    val chefRating: Int,
    val classRating: Int,
    val comment: String? = null
)

@Serializable
data class CancelBookingRequest(
    val reason: String? = null
)
