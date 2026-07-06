FROM gradle:8.5-jdk17 AS builder
WORKDIR /app
COPY build.gradle.kts settings.gradle.kts gradle.properties ./
COPY gradle ./gradle
RUN gradle dependencies --no-daemon || true
COPY src ./src
RUN gradle fatJar --no-daemon

FROM eclipse-temurin:17-jre-alpine
RUN addgroup -g 1001 -S appgroup && adduser -u 1001 -S appuser -G appgroup
WORKDIR /app
COPY --from=builder /app/build/libs/*-all.jar app.jar
RUN chown -R appuser:appgroup /app
USER appuser
ENV PORT=8080 HOST=0.0.0.0
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java -jar app.jar"]
