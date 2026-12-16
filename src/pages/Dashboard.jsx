
import { useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

import DashboardLayout from '../components/dashboard/DashboardLayout'
import DashboardWelcome from '../components/dashboard/DashboardWelcome'
import DashboardStats from '../components/dashboard/DashboardStats'
import DashboardTrips from '../components/dashboard/DashboardTrips'
import DashboardFavorites from '../components/dashboard/DashboardFavorites'
import DashboardProfile from '../components/dashboard/DashboardProfile'
import DashboardActivity from '../components/dashboard/DashboardActivity'
import DashboardQuickActions from '../components/dashboard/DashboardQuickActions'

import DataLoader from '../components/ui/DataLoader'
import DataError from '../components/ui/DataError'

import useAuth from '../hooks/useAuth'
import useFavorites from '../hooks/useFavorites'
import useSavedTrips from '../hooks/useSavedTrips'

const validTabs = [
  'overview',
  'trips',
  'favorites',
  'profile',
]

function Dashboard() {
  const { user } = useAuth()

  return (
    <DashboardContent
      key={user?.id || 'guest'}
      user={user}
    />
  )
}

function DashboardContent({ user }) {
  const [searchParams, setSearchParams] =
    useSearchParams()

  const requestedTab =
    searchParams.get('tab') || 'overview'

  const activeTab =
    validTabs.includes(requestedTab)
      ? requestedTab
      : 'overview'

  const {
    trips,
    loading: tripsLoading,
    error: tripsError,
    retry: retryTrips,
    deleteTrip,
  } = useSavedTrips()

  const {
    favorites,
    loading: favoritesLoading,
    error: favoritesError,
    retry: retryFavorites,
  } = useFavorites()

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const operationLock = useRef(false)

  function handleTabChange(tab) {
    if (!validTabs.includes(tab)) return

    setMessage('')
    setError('')

    const params =
      new URLSearchParams(searchParams)

    if (tab === 'overview') {
      params.delete('tab')
    } else {
      params.set('tab', tab)
    }

    setSearchParams(params)

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }

  async function handleDeleteTrip(id) {
    if (operationLock.current) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this saved trip?'
    )

    if (!confirmed) return

    operationLock.current = true

    setError('')
    setMessage('')

    try {
      await deleteTrip(id)

      setMessage(
        'Travel plan deleted successfully.'
      )
    } catch (err) {
      setError(
        err.message ||
        'Unable to delete the travel plan.'
      )
    } finally {
      operationLock.current = false
    }
  }

  const needsTrips =
    activeTab === 'overview' ||
    activeTab === 'trips'

  const needsFavorites =
    activeTab === 'overview' ||
    activeTab === 'favorites'

  const loading =
    (needsTrips && tripsLoading) ||
    (needsFavorites && favoritesLoading)

  const dataError =
    (needsTrips && tripsError) ||
    (needsFavorites && favoritesError)

  function retry() {
    retryTrips()
    retryFavorites()
  }

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {message && (
        <div
          role="status"
          className="flex items-start gap-3 bg-green-50 text-green-700 border border-green-100 rounded-xl p-4 text-sm"
        >
          <CheckCircle
            size={20}
            className="shrink-0"
          />
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-red-50 text-red-600 border border-red-100 rounded-xl p-4 text-sm"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />
          {error}
        </div>
      )}

      {loading ? (
        <DataLoader
          message="Loading your travel dashboard..."
        />
      ) : dataError ? (
        <DataError
          message={dataError}
          onRetry={retry}
        />
      ) : (
        <>
          {activeTab === 'overview' && (
            <>
              <DashboardWelcome user={user} />

              <DashboardStats
                trips={trips}
                favorites={favorites}
              />

              <DashboardTrips
                trips={trips}
                onDelete={handleDeleteTrip}
                compact
                onViewAll={() =>
                  handleTabChange('trips')
                }
              />

              <DashboardFavorites
                favorites={favorites}
                compact
                onViewAll={() =>
                  handleTabChange('favorites')
                }
              />

              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6">
                <DashboardQuickActions />

                <DashboardActivity
                  trips={trips}
                  user={user}
                />
              </div>
            </>
          )}

          {activeTab === 'trips' && (
            <DashboardTrips
              trips={trips}
              onDelete={handleDeleteTrip}
            />
          )}

          {activeTab === 'favorites' && (
            <DashboardFavorites
              favorites={favorites}
            />
          )}

          {activeTab === 'profile' && (
            <DashboardProfile
              key={user?.id}
            />
          )}
        </>
      )}
    </DashboardLayout>
  )
}

export default Dashboard
