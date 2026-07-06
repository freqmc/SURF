package com.lacucina.api.exceptions
import com.lacucina.data.dto.ApiResponse
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.statuspages.*
import io.ktor.server.response.*
fun Application.configureExceptionHandling() {
    install(StatusPages) {
        exception<IllegalArgumentException> { call, cause ->
            call.respond(HttpStatusCode.BadRequest, ApiResponse<String>(success = false, error = cause.message))
        }
        exception<Throwable> { call, cause ->
            call.application.environment.log.error("Error", cause)
            call.respond(HttpStatusCode.InternalServerError, ApiResponse<String>(success = false, error = "Server Error"))
        }
    }
}
