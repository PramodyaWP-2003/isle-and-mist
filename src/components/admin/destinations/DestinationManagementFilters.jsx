
import {
  Search,
  RotateCcw,
} from "lucide-react";

import {
  destinationCategories,
} from "../../../data/adminDestinationData";

const selectClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-primary outline-none focus:border-secondary";

function DestinationManagementFilters({
  search,
  setSearch,
  category,
  setCategory,
  status,
  setStatus,
  sort,
  setSort,
  resetFilters,
  total,
  filteredCount,
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <div className="relative sm:col-span-2">

          <label
            htmlFor="destination-search"
            className="mb-2 block text-xs font-medium text-muted"
          >
            Search
          </label>

          <Search
            size={18}
            className="absolute bottom-3.5 left-4 text-muted"
          />

          <input
            id="destination-search"
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search name, location..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-secondary"
          />

        </div>

        <div>

          <label
            htmlFor="category-filter"
            className="mb-2 block text-xs font-medium text-muted"
          >
            Category
          </label>

          <select
            id="category-filter"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
            className={selectClass}
          >
            <option value="all">All Categories</option>

            {destinationCategories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>

        <div>

          <label
            htmlFor="status-filter"
            className="mb-2 block text-xs font-medium text-muted"
          >
            Status
          </label>

          <select
            id="status-filter"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className={selectClass}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

        </div>

        <div>

          <label
            htmlFor="sort-filter"
            className="mb-2 block text-xs font-medium text-muted"
          >
            Sort By
          </label>

          <select
            id="sort-filter"
            value={sort}
            onChange={(event) =>
              setSort(event.target.value)
            }
            className={selectClass}
          >
            <option value="recent">Recently Updated</option>
            <option value="oldest">Oldest First</option>
            <option value="name-asc">Name: A–Z</option>
            <option value="name-desc">Name: Z–A</option>
            <option value="rating">Highest Rating</option>
          </select>

        </div>

      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">

        <p className="text-xs text-muted">
          Showing {filteredCount} of {total} destinations
        </p>

        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary"
        >
          <RotateCcw size={15} />
          Reset Filters
        </button>

      </div>

    </section>
  );
}

export default DestinationManagementFilters;
