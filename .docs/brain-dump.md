# Projeto: Clima

Este projeto vai pegar a cidade e baseado nisso, consultar o clima daquela região, exibindo as principais informações de clima, temperatura, humidade e etc.

### Aspectos Técnicos

O projeto vai ser feito em Vite + Vanilla + Typescript

### Informações da API que será usuda no projeto
Ele vai usar a API OpenMeteo, com os seguintes endpoints:

Para pegar a latitude, longitude e timezone, baseado no nome da cidade:
https://geocoding-api.open-meteo.com/v1/search?name={NOME_DA_CIDADE}&count=1&language=pt&format=json

{NOME_DA_CIDADE} = Nome da cidade que o usuário digitou

Exemplo de resposta:
{
  "results": [
    {
      "id": 2950159,
      "name": "Berlin",
      "latitude": 52.52437,
      "longitude": 13.41053,
      "elevation": 74,
      "feature_code": "PPLC",
      "country_code": "DE",
      "admin1_id": 2950157,
      "admin3_id": 6547383,
      "admin4_id": 6547539,
      "timezone": "Europe/Berlin",
      "population": 3426354,
      "postcodes": [
        "10967",
        "13347"
      ],
      "country_id": 2921044,
      "country": "Germany",
      "admin1": "State of Berlin",
      "admin3": "Berlin, Stadt",
      "admin4": "Berlin"
    }
  ],
  "generationtime_ms": 0.129838
}

Informações que PRECISAMOS:
- Name
- Latitude
- Longitude
- Timezone
- Country_code

#### Para pegar as informações de clima:
https://api.open-meteo.com/v1/forecast?latitude={LATITUDE}&longitude={LONGITUDE}&hourly=temperature_2m&current=precipitation_probability,temperature_2m,relative_humidity_2m,apparent_temperature,is_day,wind_speed_10m,wind_direction_10m,precipitation,weather_code&timezone={TIMEZONE}

{LATITUDE} = latitude
{LONGITUDE} = longitude
{TIMEZONE} = timezone

Exemplo de resposta:
{
  "latitude": 52.512604,
  "longitude": 13.419517,
  "generationtime_ms": 0.558018684387207,
  "utc_offset_seconds": -10800,
  "timezone": "America/Sao_Paulo",
  "timezone_abbreviation": "GMT-3",
  "elevation": 38,
  "current_units": {
    "time": "iso8601",
    "interval": "seconds",
    "temperature_2m": "°C",
    "precipitation_probability": "%",
    "relative_humidity_2m": "%",
    "apparent_temperature": "°C",
    "is_day": "",
    "wind_speed_10m": "km/h",
    "wind_direction_10m": "°",
    "precipitation": "mm",
    "weather_code": "wmo code"
  },
  "current": {
    "time": "2026-12-25T17:45",
    "interval": 900,
    "temperature_2m": 6.5,
    "precipitation_probability": 5,
    "relative_humidity_2m": 90,
    "apparent_temperature": 4.1,
    "is_day": 0,
    "wind_speed_10m": 8.2,
    "wind_direction_10m": 165,
    "precipitation": 0,
    "weather_code": 51
  },
  "hourly_units": {
    "time": "iso8601",
    "temperature_2m": "°C"
  },
  "hourly": {
    "time": [
      "2026-12-25T00:00",
      "2026-12-25T01:00",
      "2026-12-25T02:00",
      "2026-12-25T03:00",
      "2026-12-25T04:00",
      "2026-12-25T05:00",
      "2026-12-25T06:00",
      "2026-12-25T07:00",
      "2026-12-25T08:00",
      "2026-12-25T09:00",
      "2026-12-25T10:00",
      "2026-12-25T11:00",
      "2026-12-25T12:00",
      "2026-12-25T13:00",
      "2026-12-25T14:00",
      "2026-12-25T15:00",
      "2026-12-25T16:00",
      "2026-12-25T17:00",
      "2026-12-25T18:00",
      "2026-12-25T19:00",
      "2026-12-25T20:00",
      "2026-12-25T21:00",
      "2026-12-25T22:00",
      "2026-12-25T23:00"
    ],
    "temperature_2m": [5.7, 5.7, 5.7, 5.5, 5.4, 5.4, 5.7, 6.2, 6.5, 6.6, 7.1, 7, 6.8, 6.5, 6.5, 6.4, 6.4, 6.4, 6.5, 6.7, 6.9, 7.2, 7.6, 8]
  }
}

Informações que precisamos:
Na resposta eu tenho 2 itens:
- current_units tem as unidades de medidas das propriedade
- current tem os valores das propriedade

Propriedades obrigatórias:
- temperature_2m
- relative_humidity_2m
- apparent_temperature
- is_day
- wind_speed_10m
- wind_direction_10m
- precipitation_probability

#### Informação importante:
Teremos um arquivo com as funções do OpenMeteo, para que o projeto não faça requisição direta a API mas sim use as funções desse arquivo

Fluxo de pesquisa para receber o nome da cidade e pegar as informações de clima
- O usuário digita o nome da cidade
- O projeto pega o nome e usa o OpenMeteo para pegar a latitude, longitude e timezone dessa cidade.
- Ao pegar a latitude, longitude e timezone, o projeto usa essas informações para fazer a requisição e pegar as informações do clima dessa localização.
- Caso não ache as informações da cidade, se comportar como se não tivesse achado nada.
- Caso ache as informações da cidade,, mas não as de clima, se comportar como se não tivesse achado nada.

A busca envolve as duas requisições (buscar latitude/longitude/timezone + buscar clima), mas para o usuário é uma só, com loading.

As funções do OpenMeteo devem verificar se os parâmetros vieram, caso o contrário, age como se não tivesse vindo.


### Aspectos Visuais (Design e UX)
Tem que ter Empty State.

Teremos uma área superior centralizada que tem apenas o campo de busca da cidade

O projeto terá um sidebar na esquerda com as seguintes informações:
- Temperatura
- Nome da cidade, código do pais
- Dia atual
- Se é dia/noite (baseado no is_day)
- Weather Code

Na área principal:
- Humidade relativa
- Temperatura aparente
- Probabilidade de precipitação
- Velocidade/Direção do vento

Design geral:
- O projeto tera um fundo cinza escuro
- A parte superior não tera background, mas tando o sidebar quanto a área principal ficarão dentro de uma div com a borda bem arrendondada, fundo branco, centralizada e largura máxima de 800px.

Informações de interpretação sobre o Weather Code:
{
	"0": "Clear sky",
	"1": "Mainly clear",
	"2": "Partly cloudy",
	"3": "Overcast",
	"45": "Fog",
	"48": "Depositing rime fog",
	"51": "Light drizzle",
	"53": "Moderate drizzle",
	"55": "Dense drizzle",
	"56": "Light freezing drizzle",
	"57": "Dense freezing drizzle",
	"61": "Slight rain",
	"63": "Moderate rain",
	"65": "Heavy rain",
	"66": "Light freezing rain",
	"67": "Heavy freezing rain",
	"71": "Slight snowfall",
	"73": "Moderate snowfall",
	"75": "Heavy snowfall",
	"77": "Snow grains",
	"80": "Slight rain showers",
	"81": "Moderate rain showers",
	"82": "Violent rain showers",
	"85": "Slight snow showers",
	"86": "Heavy snow showers",
	"95": "Thunderstorm",
	"96": "Thunderstorm with slight hail",
	"97": "Heavy thunderstorm",
	"99": "Thunderstorm with heavy hail"
}

