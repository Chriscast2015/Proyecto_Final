FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["EduSupport.Server/EduSupport.Server.csproj", "EduSupport.Server/"]
RUN dotnet restore "EduSupport.Server/EduSupport.Server.csproj"

COPY ["EduSupport.Server/", "EduSupport.Server/"]
WORKDIR /src/EduSupport.Server
RUN dotnet publish "EduSupport.Server.csproj" \
    --configuration Release \
    --no-restore \
    --output /app/publish \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 10000

COPY --from=build /app/publish .

USER $APP_UID
ENTRYPOINT ["dotnet", "EduSupport.Server.dll"]
