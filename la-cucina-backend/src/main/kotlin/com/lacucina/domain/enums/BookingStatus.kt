package com.lacucina.domain.enums
import kotlinx.serialization.Serializable
@Serializable enum class BookingStatus { PENDING_CONFIRMATION, CONFIRMED, COMPLETED, CANCELLED_BY_CLIENT, CANCELLED_BY_STUDIO }
