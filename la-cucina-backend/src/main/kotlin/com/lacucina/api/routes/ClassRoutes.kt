package com.lacucina.api.routes

import com.lacucina.data.dto.ApiResponse
import com.lacucina.data.dto.MasterClassDto
import com.lacucina.domain.service.ClassService
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.koin.ktor.ext.inject

fun Route.classRoutes() {
    val classService: ClassService by inject()

    route("/classes") {
        get {
            val classes = classService.getAllClasses()
            call.respond(ApiResponse(success = true, data = classes))
        }

        get("/{id}") {
            val id = call.parameters["id"] ?: return@get call.respond(
                HttpStatusCode.BadRequest, ApiResponse<List<MasterClassDto>>(success = false, error = "ID обязателен")
            )
            try {
                val cls = classService.getClassById(id)
                call.respond(ApiResponse(success = true, data = cls))
            } catch (e: NoSuchElementException) {
                call.respond(HttpStatusCode.NotFound, ApiResponse<List<MasterClassDto>>(success = false, error = e.message))
            }
        }
    }
}
