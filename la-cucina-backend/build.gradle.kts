plugins {
    alias(libs.plugins.kotlin.jvm)
    alias(libs.plugins.kotlin.serialization)
    application
}

group = "com.lacucina"
version = "1.0.0"

application {
    mainClass.set("com.lacucina.ApplicationKt")
    applicationDefaultJvmArgs = listOf("-Xms512m", "-Xmx1024m", "-XX:+UseG1GC")
}

repositories { mavenCentral() }

dependencies {
    implementation(libs.bundles.ktor.server)
    implementation(libs.kotlinx.coroutines.core)
    implementation(libs.kotlinx.datetime)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.koin.ktor)
    implementation(libs.koin.logger.slf4j)
    implementation(libs.logback.classic)
    implementation(libs.bcrypt)
    implementation(libs.java.jwt)
    
    // Database
    implementation(libs.postgresql)
    implementation(libs.bundles.exposed)
    implementation(libs.hikari)

    testImplementation(libs.kotlin.test.junit)
    testImplementation(libs.junit)
    testImplementation(libs.mockk)
    testImplementation(libs.ktor.server.test.host)
}

kotlin { jvmToolchain(17) }

tasks.register<Jar>("fatJar") {
    archiveClassifier.set("all")
    duplicatesStrategy = DuplicatesStrategy.EXCLUDE
    manifest { attributes["Main-Class"] = "com.lacucina.ApplicationKt" }
    from(configurations.runtimeClasspath.get().map { if (it.isDirectory) it else zipTree(it) })
    with(tasks.jar.get() as CopySpec)
    exclude("META-INF/*.SF", "META-INF/*.DSA", "META-INF/*.RSA")
}
tasks.build { dependsOn("fatJar") }
