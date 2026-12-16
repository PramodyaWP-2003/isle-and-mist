import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  Search,
  SearchX,
  RotateCcw,
  Compass,
} from 'lucide-react'

// Experience Components

import ExperiencesHero from '../components/experiences/ExperiencesHero'

import ExperienceExploreCard from '../components/experiences/ExperienceExploreCard'

import ExperienceDetailsModal from '../components/experiences/ExperienceDetailsModal'

import ExperiencesCTA from '../components/experiences/ExperiencesCTA'

// Shared Components

import SectionHeading from '../components/ui/SectionHeading'

import DataLoader from '../components/ui/DataLoader'

import DataError from '../components/ui/DataError'

// Database Hook

import {
  useExperiences,
} from '../hooks/useExperiences'


function Experiences() {

  const [searchParams, setSearchParams] =
    useSearchParams()

  const [search, setSearch] =
    useState('')

  const [selectedExperience, setSelectedExperience] =
    useState(null)

  const {
    experiences,
    loading,
    error,
    retry,
  } = useExperiences()

  const category =
    searchParams.get('category') || 'all'


  // ===========================================
  // DYNAMIC EXPERIENCE FILTERS
  // ===========================================

  const filters = [

    {
      id: 'all',
      title: 'All Experiences',
    },

    ...experiences
      .filter((item) => item.id !== 'all')
      .map((experience) => ({
        id: experience.id,
        title: experience.title,
      })),

  ]


  // ===========================================
  // UPDATE CATEGORY FILTER
  // ===========================================

  function handleCategoryChange(value) {

    setSearchParams(

      (previous) => {

        const params =
          new URLSearchParams(previous)

        if (value === 'all') {

          params.delete('category')

        } else {

          params.set('category', value)

        }

        return params
      },

      { replace: true }
    )
  }


  // ===========================================
  // RESET FILTERS
  // ===========================================

  function handleResetFilters() {

    setSearch('')

    handleCategoryChange('all')
  }


  // ===========================================
  // FILTER EXPERIENCES
  // ===========================================

  const searchTerm =
    search.trim().toLowerCase()

  const filteredExperiences =
    experiences.filter((experience) => {

      const matchesCategory =
        category === 'all' ||
        experience.id === category

      const searchableText = [

        experience.title,

        experience.subtitle,

        experience.description,

        ...experience.details.activities,

      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        searchableText.includes(searchTerm)

      return (
        matchesCategory &&
        matchesSearch
      )
    })


  // ===========================================
  // SELECTED EXPERIENCE DETAILS
  // ===========================================

  const activeExperience =
    experiences.find(
      (experience) =>
        experience.id === selectedExperience
    )

  const activeDetails =
    activeExperience?.details


  return (
    <>

      {/* 01 - Cinematic Hero */}

      <ExperiencesHero />


      {/* 02 - Experiences Section */}

      <section
        id="explore-experiences"
        className="section-padding bg-cream scroll-mt-24"
      >

        <div className="section-container">

          <SectionHeading
            subtitle="Experience the Island"
            title="Find Your Next Adventure"
            description="Discover unique experiences that match your interests and create unforgettable memories across Sri Lanka."
          />


          {/* Loading State */}

          {loading ? (

            <DataLoader
              message="Loading travel experiences..."
            />

          ) : error ? (

            <DataError
              message={error}
              onRetry={retry}
            />

          ) : (

            <>

              {/* Search */}

              <div className="relative max-w-xl mx-auto mb-8">

                <Search
                  size={21}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-secondary"
                />

                <input
                  type="search"
                  aria-label="Search travel experiences"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search experiences..."
                  className="w-full rounded-full border border-primary/10 bg-white py-4 pl-14 pr-5 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/10"
                />

              </div>


              {/* Dynamic Category Filters */}

              <div className="flex flex-wrap items-center justify-center gap-3 mb-10">

                {filters.map((filter) => {

                  const active =
                    category === filter.id

                  return (

                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        handleCategoryChange(filter.id)
                      }
                      className={`rounded-full px-5 py-3 text-sm font-medium transition-all ${
                        active
                          ? 'bg-primary text-white'
                          : 'bg-white border border-primary/10 text-primary hover:border-secondary hover:bg-secondary/5'
                      }`}
                    >

                      {filter.title}

                    </button>

                  )
                })}

              </div>


              {/* Results Counter */}

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/10 pb-4 mb-8">

                <p
                  aria-live="polite"
                  className="text-muted text-sm"
                >

                  Showing{' '}

                  <span className="font-semibold text-primary">
                    {filteredExperiences.length}
                  </span>

                  {' '}of {experiences.length} experiences

                </p>

                {(category !== 'all' || search) && (

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 text-primary text-sm font-medium hover:text-secondary"
                  >

                    <RotateCcw size={16} />

                    Reset Filters

                  </button>

                )}

              </div>


              {/* Experience Cards */}

              {filteredExperiences.length > 0 ? (

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">

                  {filteredExperiences.map(
                    (experience, index) => (

                      <ExperienceExploreCard
                        key={experience.id}
                        experience={experience}
                        details={experience.details}
                        onExplore={setSelectedExperience}
                        index={index}
                      />

                    )
                  )}

                </div>

              ) : (

                /* Empty State */

                <div className="bg-white rounded-2xl border border-primary/10 p-10 md:p-16 text-center">

                  <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-6">

                    {experiences.length === 0 ? (

                      <Compass
                        size={36}
                        className="text-secondary"
                      />

                    ) : (

                      <SearchX
                        size={36}
                        className="text-secondary"
                      />

                    )}

                  </div>

                  <h3 className="font-heading text-3xl font-semibold text-primary mb-4">

                    {experiences.length === 0
                      ? 'New Experiences Coming Soon'
                      : 'No Experiences Found'}

                  </h3>

                  <p className="text-muted text-sm mb-6">

                    {experiences.length === 0
                      ? 'We are preparing new adventures for you.'
                      : 'Try changing your search or experience category.'}

                  </p>

                  {experiences.length > 0 && (

                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-2 bg-primary text-white rounded-full px-6 py-3 hover:bg-secondary transition-colors"
                    >

                      <RotateCcw size={18} />

                      View All Experiences

                    </button>

                  )}

                </div>

              )}

            </>

          )}

        </div>

      </section>


      {/* 03 - Call to Action */}

      <ExperiencesCTA />


      {/* 04 - Experience Details Modal */}

      {activeExperience && activeDetails && (

        <ExperienceDetailsModal
          key={activeExperience.id}
          experience={activeExperience}
          details={activeDetails}
          onClose={() =>
            setSelectedExperience(null)
          }
        />

      )}

    </>
  )
}

export default Experiences