package com.lacucina.domain.model
import com.lacucina.domain.enums.CuisineType
import com.lacucina.domain.enums.DifficultyLevel
import kotlinx.datetime.Instant
data class MasterClass(val id: String, val title: String, val description: String, val chef: String,
    val chefRating: Double, val date: String, val time: String, val durationHours: Double,
    val difficulty: DifficultyLevel, val cuisine: CuisineType, val price: Int, val rentPrice: Int,
    val totalSeats: Int, val freeSeats: Int, val images: List<String>, val ingredients: List<String>,
    val address: String, val isNew: Boolean = false, val isHit: Boolean = false,
    val availableRentCount: Int = 5, val createdAt: Instant = Instant.fromEpochMilliseconds(System.currentTimeMillis()))
