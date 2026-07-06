package com.lacucina.api.routes

import com.lacucina.data.dto.*
import com.lacucina.domain.service.BookingService
import com.lacucina.utils.getUserIdFromToken  // ← ИМПОРТ ИЗ utils
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import org.koin.ktor.ext.inject

fun Route.bookingRoutes() {
    val bookingService: BookingService by inject()

    route("/bookings") {
        get {
            val userId = call.getUserIdFromToken() ?: return@get call.respond(
                HttpStatusCode.Unauthorized, ApiResponse<List<BookingDto>>(success = false, error = "Не авторизован")
            )
            val bookings = bookingService.getUserBookings(userId)
            call.respond(ApiResponse(success = true, data = bookings))
        }

        post {
            val userId = call.getUserIdFromToken() ?: return@post call.respond(
                HttpStatusCode.Unauthorized, ApiResponse<BookingDto>(success = false, error = "Не авторизован")
            )
            val request = call.receive<CreateBookingRequest>()
            try {
                val booking = bookingService.createBooking(userId, request)
                call.respond(HttpStatusCode.Created, ApiResponse(success = true, data = booking))
            } catch (e: Exception) {
                call.respond(HttpStatusCode.BadRequest, ApiResponse<BookingDto>(success = false, error = e.message))
            }
        }

        post("/{id}/cancel") {
            val userId = call.getUserIdFromToken() ?: return@post call.respond(
                HttpStatusCode.Unauthorized, ApiResponse<BookingDto>(success = false, error = "Не авторизован")
            )
            val id = call.parameters["id"]!!
            try {
                val booking = bookingService.cancelBooking(userId, id)
                call.respond(ApiResponse(success = true, data = booking))
            } catch (e: Exception) {
                call.respond(HttpStatusCode.BadRequest, ApiResponse<BookingDto>(success = false, error = e.message))
            }
        }

        post("/{id}/rate") {
            val userId = call.getUserIdFromToken() ?: return@post call.respond(
                HttpStatusCode.Unauthorized, ApiResponse<BookingDto>(success = false, error = "Не авторизован")
            )
            val id = call.parameters["id"]!!
            val request = call.receive<RateBookingRequest>()
            try {
                val booking = bookingService.rateBooking(userId, id, request)
                call.respond(ApiResponse(success = true, data = booking))
            } catch (e: Exception) {
                call.respond(HttpStatusCode.BadRequest, ApiResponse<BookingDto>(success = false, error = e.message))
            }
        }
    }
}
