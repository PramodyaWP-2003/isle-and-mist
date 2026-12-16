import { useEffect } from "react";

import { useLocation } from "react-router-dom";

import { seoData } from "../data/seoData";

import tourPackages from "../data/tourPackages";

import {
  useDestination,
} from "../hooks/useDestinations";

function setMeta(attribute, name, content) {
  let element = document.head.querySelector(
    `meta[${attribute}="${name}"]`
  );

  if (!element) {
    element = document.createElement("meta");

    element.setAttribute(attribute, name);

    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function getPageMetadata(
  pathname,
  destination,
  loading,
  error
) {
  const path =
    pathname.replace(/\/+$/, "") || "/";

  // Administration pages.

  if (
    path === "/admin" ||
    path.startsWith("/admin/")
  ) {
    return {
      title: "Administration",
      description:
        "Isle & Mist secure administration portal.",
      noIndex: true,
    };
  }

  // Standard pages.

  if (seoData[path]) {
    return seoData[path];
  }

  // Dynamic destination pages.

  const destinationMatch = path.match(
    /^\/destinations\/([^/]+)$/
  );

  if (destinationMatch) {
    if (loading) {
      return {
        title: "Explore Sri Lanka",
        description:
          "Discover beautiful destinations across Sri Lanka.",
        noIndex: true,
      };
    }

    if (error) {
      return {
        title: "Destination Unavailable",
        description:
          "Destination information is temporarily unavailable.",
        noIndex: true,
      };
    }

    if (destination) {
      return {
        title: `Discover ${destination.name}`,
        description: destination.description,
        noIndex: false,
      };
    }

    return {
      title: "Destination Not Found",
      description:
        "The requested destination is unavailable.",
      noIndex: true,
    };
  }

  // Tour package pages.

  const packageMatch = path.match(
    /^\/tour-packages\/([^/]+)$/
  );

  if (packageMatch) {
    const tour = tourPackages.find(
      (item) => item.id === packageMatch[1]
    );

    if (tour) {
      return {
        title: tour.title,
        description: tour.description,
      };
    }
  }

  return {
    title: "Page Not Found",
    description:
      "The requested Isle & Mist page could not be found.",
    noIndex: true,
  };
}

function PageSEO() {
  const { pathname } = useLocation();

  const path =
    pathname.replace(/\/+$/, "") || "/";

  const destinationMatch = path.match(
    /^\/destinations\/([^/]+)$/
  );

  const slug = destinationMatch?.[1] || "";

  const {
    destination,
    loading,
    error,
  } = useDestination(slug);

  useEffect(() => {
    const metadata = getPageMetadata(
      pathname,
      destination,
      loading,
      error
    );

    const title =
      `${metadata.title} | Isle & Mist`;

    document.title = title;

    setMeta(
      "name",
      "description",
      metadata.description
    );

    setMeta(
      "name",
      "robots",
      metadata.noIndex
        ? "noindex, nofollow"
        : "index, follow"
    );

    setMeta(
      "property",
      "og:title",
      title
    );

    setMeta(
      "property",
      "og:description",
      metadata.description
    );

    setMeta(
      "property",
      "og:site_name",
      "Isle & Mist"
    );

    setMeta(
      "property",
      "og:type",
      "website"
    );

    setMeta(
      "name",
      "twitter:card",
      "summary"
    );

    setMeta(
      "name",
      "twitter:title",
      title
    );

    setMeta(
      "name",
      "twitter:description",
      metadata.description
    );
  }, [
    pathname,
    destination,
    loading,
    error,
  ]);

  return null;
}

export default PageSEO;