FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/WASD.API/WASD.API.csproj backend/WASD.API/
RUN dotnet restore backend/WASD.API/WASD.API.csproj

COPY backend/WASD.API/ backend/WASD.API/
WORKDIR /src/backend/WASD.API
RUN dotnet publish WASD.API.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "WASD.API.dll"]
