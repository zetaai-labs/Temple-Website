# Build from the repository root (Render default). The Spring Boot app lives in ./temple.
# temple/Dockerfile still works when Render's Root Directory is set to "temple".
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY temple/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY temple/src ./src
RUN mvn -q -B clean package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
# Render sets PORT; the app reads it (server.port=${PORT:8080})
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "app.jar"]
