import { create } from "zustand";

const useProjectStore = create((set) => ({
  /* =======================================================
      PROJECT
  ======================================================= */

  projectName: "New Project",

  address: "",

  projectType: "Residential",

  phase: "property",

  /* =======================================================
      PROPERTY INTELLIGENCE
  ======================================================= */

  analysisRunning: false,

  analysisComplete: false,

  property: null,

  zoning: null,

  far: null,

  setbacks: null,

  maxHeight: null,

  utilities: null,

  floodZone: null,

  environmental: null,

  marketAnalysis: null,

  /* =======================================================
      BUILDING
  ======================================================= */

  conceptImage: null,

  designPrompt: "",

  architecturalStyle: "",

  buildingName: "",

  floors: 0,

  units: 0,

  squareFeet: 0,

  parkingSpaces: 0,

  rooftopAmenities: [],

  /* =======================================================
      CONCEPT
  ======================================================= */

  concept: null,

  conceptGenerating: false,

  /* =======================================================
      PROJECT INTELLIGENCE
  ======================================================= */

  constructionCost: 0,

  projectValue: 0,

  revenue: 0,

  roi: 0,

  irr: 0,

  capRate: 0,

  scheduleMonths: 0,

  feasibility: 0,

  /* =======================================================
      PERMIT
  ======================================================= */

  permitReadiness: 0,

  permitStatus: null,

  /* =======================================================
      CONVERSATION
  ======================================================= */

  messages: [],

  /* =======================================================
      VERSION HISTORY
  ======================================================= */

  versions: [],

  activeVersion: 0,

  /* =======================================================
      ACTIONS
  ======================================================= */

  setAddress: (address) =>
    set({
      address,
    }),

  startAnalysis: () =>
    set({
      analysisRunning: true,
      analysisComplete: false,
    }),

  finishAnalysis: (property) =>
    set({
      analysisRunning: false,
      analysisComplete: true,
      property,
      address: property.address,
      zoning: property.zoning,
      far: property.far,
      maxHeight: property.maxHeight,
      utilities: property.utilities,
      floodZone: property.floodZone,
      phase: "studio",
    }),

  resetProject: () =>
    set({
      analysisRunning: false,
      analysisComplete: false,
      property: null,
      address: "",
      conceptImage: null,
      messages: [],
      phase: "property",
    }),

  setConceptImage: (image) =>
    set({
      conceptImage: image,
    }),

  setConceptGenerating: (value) =>
    set({
      conceptGenerating: value,
    }),

  setConcept: (concept) =>
    set({
      concept,
      conceptGenerating: false,
      buildingName: concept.title,
      floors: concept.stories,
      units: concept.units,
      squareFeet: concept.squareFeet,
      roi: concept.roi,
      constructionCost: concept.estimatedCost,
      revenue: concept.estimatedRevenue,
    }),

  setBuildingData: (data) =>
    set({
      ...data,
    }),

  setFinancialData: (data) =>
    set({
      ...data,
    }),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  clearMessages: () =>
    set({
      messages: [],
    }),
}));

export default useProjectStore;
