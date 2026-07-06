package com.lacucina.di

import com.lacucina.data.datasource.BookingRepositoryImpl
import com.lacucina.data.datasource.ClassRepositoryImpl
import com.lacucina.data.datasource.UserRepositoryImpl
import com.lacucina.domain.repository.BookingRepository
import com.lacucina.domain.repository.ClassRepository
import com.lacucina.domain.repository.UserRepository
import com.lacucina.domain.service.AuthService
import com.lacucina.domain.service.BookingService
import com.lacucina.domain.service.ClassService
import com.lacucina.domain.service.UserService
import org.koin.dsl.module

val appModule = module {
    // 1. Регистрируем репозитории (работа с БД)
    single<UserRepository> { UserRepositoryImpl() }
    single<ClassRepository> { ClassRepositoryImpl() }
    single<BookingRepository> { BookingRepositoryImpl() }

    // 2. Регистрируем сервисы (бизнес-логика)
    // Koin автоматически передаст нужные репозитории через get()
    single { AuthService(get()) }
    single { UserService(get()) }
    single { ClassService(get()) }
    single { BookingService(get(), get(), get()) }
}
