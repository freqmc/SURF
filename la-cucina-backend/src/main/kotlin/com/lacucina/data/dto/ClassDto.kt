package com.lacucina.data.dto

import com.lacucina.domain.enums.CuisineType
import com.lacucina.domain.enums.DifficultyLevel
import kotlinx.serialization.Serializable

@Serializable
data class MasterClassDto(
    val id: String,
    val title: String,
    val description: String,
    val chef: String,
    val chefRating: Double,
    val date: String,
    val time: String,
    val durationHours: Double,
    val difficulty: DifficultyLevel,
    val cuisine: CuisineType,
    val price: Int,
    val rentPrice: Int,
    val totalSeats: Int,
    val freeSeats: Int,
    val images: List<String>,
    val ingredients: List<String>,
    val address: String,
    val isNew: Boolean,
    val isHit: Boolean
)
