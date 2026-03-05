import { createContext, useContext, useState, useEffect } from 'react';

const LocaleContext = createContext();

const translations = {
  en: {
    dashboard: 'Dashboard',
    expenses: 'Expenses',
    income: 'Income',
    budgets: 'Budgets',
    categories: 'Categories',
    analytics: 'Analytics',
    settings: 'Settings',
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    totalExpenses: 'Total Expenses',
    totalIncome: 'Total Income',
    netBalance: 'Net Balance',
    trackExpenses: 'Track and manage your expenses',
    addExpense: 'Add Expense',
    language: 'Language',
  },
  es: {
    dashboard: 'Panel',
    expenses: 'Gastos',
    income: 'Ingresos',
    budgets: 'Presupuestos',
    categories: 'Categorías',
    analytics: 'Analítica',
    settings: 'Configuración',
    add: 'Agregar',
    edit: 'Editar',
    delete: 'Eliminar',
    totalExpenses: 'Gastos Totales',
    totalIncome: 'Ingresos Totales',
    netBalance: 'Balance Neto',
    trackExpenses: 'Rastrea y gestiona tus gastos',
    addExpense: 'Agregar Gasto',
    language: 'Idioma',
  },
  fr: {
    dashboard: 'Tableau de bord',
    expenses: 'Dépenses',
    income: 'Revenus',
    budgets: 'Budgets',
    categories: 'Catégories',
    analytics: 'Analytique',
    settings: 'Paramètres',
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    totalExpenses: 'Dépenses Totales',
    totalIncome: 'Revenus Totaux',
    netBalance: 'Solde Net',
    trackExpenses: 'Suivez et gérez vos dépenses',
    addExpense: 'Ajouter une Dépense',
    language: 'Langue',
  },
  de: {
    dashboard: 'Dashboard',
    expenses: 'Ausgaben',
    income: 'Einkommen',
    budgets: 'Budgets',
    categories: 'Kategorien',
    analytics: 'Analytik',
    settings: 'Einstellungen',
    add: 'Hinzufügen',
    edit: 'Bearbeiten',
    delete: 'Löschen',
    totalExpenses: 'Gesamtausgaben',
    totalIncome: 'Gesamteinkommen',
    netBalance: 'Nettobilanz',
    trackExpenses: 'Verfolgen und verwalten Sie Ihre Ausgaben',
    addExpense: 'Ausgabe Hinzufügen',
    language: 'Sprache',
  },
};

const locales = {
  en: { name: 'English', flag: '🇺🇸' },
  es: { name: 'Español', flag: '🇪🇸' },
  fr: { name: 'Français', flag: '🇫🇷' },
  de: { name: 'Deutsch', flag: '🇩🇪' },
};

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => localStorage.getItem('locale') || 'en');

  useEffect(() => {
    localStorage.setItem('locale', locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const t = (key) => translations[locale]?.[key] || translations.en[key] || key;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(amount);
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat(locale).format(new Date(date));
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t, formatCurrency, formatDate, locales }}>
      {children}
    </LocaleContext.Provider>
  );
}

export const useLocale = () => useContext(LocaleContext);
