import React from "react";
import type { ReadingStatus } from "../App";

type BookFiltersProps = {
  genres: string[];
  searchTerm: string;
  selectedGenre: string;
  readingStatus: ReadingStatus;
  activeFilterCount: number;
  hasActiveFilters: boolean;
  onSearchTermChange: (value: string) => void;
  onGenreChange: (value: string) => void;
  onReadingStatusChange: (value: ReadingStatus) => void;
  onClearFilters: () => void;
};

export function BookFilters({
  genres,
  searchTerm,
  selectedGenre,
  readingStatus,
  activeFilterCount,
  hasActiveFilters,
  onSearchTermChange,
  onGenreChange,
  onReadingStatusChange,
  onClearFilters
}: BookFiltersProps) {
  return (
    <section className="filters" aria-label="Book filters">
      <label>
        Search
        <input
          type="search"
          value={searchTerm}
          placeholder="Search by title or author"
          onChange={(event) => onSearchTermChange(event.target.value)}
        />
      </label>

      <label>
        Genre
        <select value={selectedGenre} onChange={(event) => onGenreChange(event.target.value)}>
          <option value="all">All genres</option>
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </label>

      <label>
        Status
        <select
          value={readingStatus}
          onChange={(event) => onReadingStatusChange(event.target.value as ReadingStatus)}
        >
          <option value="all">All books</option>
          <option value="read">Read</option>
          <option value="unread">Unread</option>
        </select>
      </label>

      {activeFilterCount > 0 && (
        <p className="active-filter-count" lang="es" role="status">
          {activeFilterCount === 1
            ? "1 filtro activo"
            : `${activeFilterCount} filtros activos`}
        </p>
      )}

      {hasActiveFilters && (
        <button className="clear-filters-button" type="button" lang="es" onClick={onClearFilters}>
          Limpiar filtros
        </button>
      )}
    </section>
  );
}
