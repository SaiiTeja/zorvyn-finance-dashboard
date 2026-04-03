import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { initialTransactions } from "../data/transactions";

const STORAGE_KEY = "zorvyn-finance-dashboard";

const initialState = {
  transactions: initialTransactions,
  role: "viewer",
  search: "",
  typeFilter: "all",
  categoryFilter: "all",
  sortBy: "newest",
  darkMode: false,
};

function loadState() {
  if (typeof window === "undefined") return initialState;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;

    const parsed = JSON.parse(saved);

    return {
      ...initialState,
      ...parsed,
      transactions:
        Array.isArray(parsed.transactions) && parsed.transactions.length
          ? parsed.transactions
          : initialTransactions,
    };
  } catch {
    return initialState;
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "SET_ROLE":
      return { ...state, role: action.payload };

    case "SET_SEARCH":
      return { ...state, search: action.payload };

    case "SET_TYPE_FILTER":
      return { ...state, typeFilter: action.payload };

    case "SET_CATEGORY_FILTER":
      return { ...state, categoryFilter: action.payload };

    case "SET_SORT_BY":
      return { ...state, sortBy: action.payload };

    case "TOGGLE_DARK_MODE":
      return { ...state, darkMode: !state.darkMode };

    case "ADD_TRANSACTION":
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };

    case "UPDATE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map((tx) =>
          tx.id === action.payload.id ? action.payload : tx
        ),
      };

    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((tx) => tx.id !== action.payload),
      };

    case "RESET_FILTERS":
      return {
        ...state,
        search: "",
        typeFilter: "all",
        categoryFilter: "all",
        sortBy: "newest",
      };

    case "SET_ALL":
      return { ...state, ...action.payload };

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = state.darkMode ? "dark" : "light";
    }
  }, [state.darkMode]);

  const value = useMemo(
    () => ({
      ...state,
      setRole: (role) => dispatch({ type: "SET_ROLE", payload: role }),
      setSearch: (value) => dispatch({ type: "SET_SEARCH", payload: value }),
      setTypeFilter: (value) =>
        dispatch({ type: "SET_TYPE_FILTER", payload: value }),
      setCategoryFilter: (value) =>
        dispatch({ type: "SET_CATEGORY_FILTER", payload: value }),
      setSortBy: (value) => dispatch({ type: "SET_SORT_BY", payload: value }),
      toggleDarkMode: () => dispatch({ type: "TOGGLE_DARK_MODE" }),
      addTransaction: (tx) => dispatch({ type: "ADD_TRANSACTION", payload: tx }),
      updateTransaction: (tx) =>
        dispatch({ type: "UPDATE_TRANSACTION", payload: tx }),
      deleteTransaction: (id) =>
        dispatch({ type: "DELETE_TRANSACTION", payload: id }),
      resetFilters: () => dispatch({ type: "RESET_FILTERS" }),
    }),
    [state]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppStore must be used inside AppProvider");
  }
  return ctx;
}