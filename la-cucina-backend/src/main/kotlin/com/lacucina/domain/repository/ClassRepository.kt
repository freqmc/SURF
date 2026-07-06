package com.lacucina.domain.repository

import com.lacucina.domain.model.MasterClass

interface ClassRepository {
    suspend fun findAll(): List<MasterClass>
    suspend fun findById(id: String): MasterClass?
    suspend fun findByDate(date: String): List<MasterClass>
    suspend fun decrementFreeSeats(id: String): Boolean
    suspend fun incrementFreeSeats(id: String): Boolean
}
