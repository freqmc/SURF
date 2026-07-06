package com.lacucina.data.dto

import kotlinx.serialization.Serializable

@Serializable
data class UpdateUserRequest(
    val name: String? = null,
    val phone: String? = null,
    val email: String? = null,
    val allergies: String? = null
)
