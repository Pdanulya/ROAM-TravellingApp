import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { parseCountries, type Country } from "./model";

export const countriesApi = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.worldbank.org/v2/",
    timeout: 20000,
  }),
  endpoints: (builder) => ({
    place: builder.query<
      {
        thumbnail?: { source: string };
        extract?: string;
        description?: string;
      },
      string
    >({
      query: (title) =>
        "https://en.wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(title.replaceAll(" ", "_")),
      keepUnusedDataFor: 900,
    }),
    countries: builder.query<Country[], void>({
      query: () => "country?format=json&per_page=400",
      transformResponse: parseCountries,
    }),
    country: builder.query<Country, string>({
      query: (id) => "country/" + encodeURIComponent(id) + "?format=json",
      transformResponse: (raw: unknown) => {
        const country = parseCountries(raw)[0];
        if (!country) throw new Error("Country missing");
        return country;
      },
    }),
  }),
});
export const { useCountriesQuery, useCountryQuery, usePlaceQuery } =
  countriesApi;
