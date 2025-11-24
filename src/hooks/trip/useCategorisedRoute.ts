"use client"

import { useState } from "react"

export function useCategorisedRoute() {
  const [useCategories, setUseCategories] = useState(true);

  return {
    useCategories,
    setUseCategories
  }
}