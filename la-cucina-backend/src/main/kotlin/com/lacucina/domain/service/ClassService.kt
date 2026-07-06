package com.lacucina.domain.service

import com.lacucina.data.dto.MasterClassDto
import com.lacucina.domain.model.MasterClass
import com.lacucina.domain.repository.ClassRepository

class ClassService(
    private val classRepository: ClassRepository
) {
    suspend fun getAllClasses(): List<MasterClassDto> =
        classRepository.findAll().map { it.toDto() }

    suspend fun getClassById(id: String): MasterClassDto {
        val cls = classRepository.findById(id)
            ?: throw NoSuchElementException("Класс не найден")
        return cls.toDto()
    }

    private fun MasterClass.toDto() = MasterClassDto(
        id = id, title = title, description = description,
        chef = chef, chefRating = chefRating,
        date = date, time = time, durationHours = durationHours,
        difficulty = difficulty, cuisine = cuisine,
        price = price, rentPrice = rentPrice,
        totalSeats = totalSeats, freeSeats = freeSeats,
        images = images, ingredients = ingredients,
        address = address, isNew = isNew, isHit = isHit
    )
}
