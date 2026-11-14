import { styled } from "@linaria/react";
import {
	useClimateEntity,
	useConfig,
	useSunEntity,
	useWeatherEntity,
} from "../hooks/HassProvider.tsx";
import { startOfDay } from "../lib/dateTime.ts";
import { getWeatherIcon } from "../lib/weatherIcons.ts";
import { MergedWeatherForecast } from "../types/Entities.ts";
import { Card } from "./Card.tsx";
import { Loader } from "./Loader.tsx";
import { WeeklyForecast } from "./forecast/WeatherForecast.tsx";

const FORECAST_DAYS = 3;

export default function Weather() {
	const climate = useClimateEntity();
	const sun = useSunEntity();
	const weather = useWeatherEntity();
	const config = useConfig();

	const indoorTemp = numeric(climate?.attributes.current_temperature);
	const outdoorTemp = numeric(weather?.attributes.temperature);
	const tempUnit =
		text(weather?.attributes.temperature_unit) ||
		config?.unit_system.temperature ||
		"";
	const condition = weatherCondition(weather?.state);
	const forecasts = dailyForecasts(weather);
	const hasForecast = forecasts.some((day) => day != null);
	const hasWeather = condition != null || hasForecast;

	if (indoorTemp == null && outdoorTemp == null && !hasWeather) {
		return <Loader />;
	}

	const icon = condition ? getWeatherIcon(condition, sun ?? true) : null;
	const currentTemp =
		outdoorTemp ?? forecasts.find((day) => day != null)?.temperature;

	return (
		<Card>
			<CurrentWeather>
				{icon ? <WeatherIcon image={icon} /> : null}
				<WeatherStack>
					{indoorTemp != null ? (
						<>
							<Temp>
								{indoorTemp}
								{tempUnit}
							</Temp>
							<Emoji>🏠</Emoji>
						</>
					) : null}
					{outdoorTemp != null ? (
						<>
							<Temp>
								{outdoorTemp}
								{tempUnit}
							</Temp>
							<Emoji>🏞️</Emoji>
						</>
					) : null}
				</WeatherStack>
			</CurrentWeather>
			{hasForecast && currentTemp != null ? (
				<Forecast>
					<WeeklyForecast forecasts={forecasts} currentTemp={currentTemp} />
				</Forecast>
			) : null}
		</Card>
	);
}

function numeric(value: unknown): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function text(value: unknown): string | null {
	return typeof value === "string" && value ? value : null;
}

function weatherCondition(state: string | undefined): string | null {
	if (!state || state === "unavailable" || state === "unknown") return null;
	return state;
}

function dailyForecasts(
	weather: ReturnType<typeof useWeatherEntity>,
): (MergedWeatherForecast | null)[] {
	const days = weather?.forecast?.forecast ?? [];
	const parsed = days
		.flatMap((day): MergedWeatherForecast[] => {
			const temperature = numeric(day.temperature);
			const condition = text(day.condition);
			if (temperature == null || !condition || !day.datetime) return [];
			const datetime = new Date(day.datetime);
			if (Number.isNaN(datetime.getTime()) || datetime < startOfDay())
				return [];
			return [
				{
					temperature,
					templow: numeric(day.templow) ?? temperature,
					condition,
					datetime,
				},
			];
		})
		.slice(0, FORECAST_DAYS);
	return parsed.length ? padForecasts(parsed, FORECAST_DAYS) : [];
}

function padForecasts(
	forecasts: MergedWeatherForecast[],
	count: number,
): (MergedWeatherForecast | null)[] {
	return Array.from({ length: count }, (_, i) => forecasts[i] ?? null);
}

const CurrentWeather = styled.div`
	display: grid;
	grid-template-columns: auto 1fr;
`;
const WeatherIcon = styled.div<{ image: string }>`
	width: 40vh;
	height: 40vh;
	background-image: ${(props) => `url("${props.image}")`};
	background-size: 125%;
	background-position: center;
`;

const WeatherStack = styled.div`
	font-size: 12vh;
	display: grid;
	grid-template-columns: 1fr auto;
	column-gap: 4vh;
	flex-direction: column;
	align-items: center;
`;
const Emoji = styled.span`
	font-size: 8vh;
`;
const Temp = styled.span`
	display: inline-block;
	min-width: 20vh;
	text-align: right;
`;

const Forecast = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	flex: 1;
	min-height: 0;
`;
