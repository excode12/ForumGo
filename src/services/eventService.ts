// Event Service for real-time updates
// Custom EventEmitter implementation for React Native
class EventEmitter {
  private events: { [key: string]: Function[] } = {};

  on(event: string, listener: Function) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  off(event: string, listener: Function) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(l => l !== listener);
    }
  }

  emit(event: string, ...args: any[]) {
    if (this.events[event]) {
      this.events[event].forEach(listener => listener(...args));
    }
  }

  removeAllListeners(event?: string) {
    if (event) {
      delete this.events[event];
    } else {
      this.events = {};
    }
  }
}

class EventService extends EventEmitter {
  // Survey events
  static SURVEY_CREATED = 'survey:created';
  static SURVEY_UPDATED = 'survey:updated';
  static SURVEY_DELETED = 'survey:deleted';
  static SURVEY_PUBLISHED = 'survey:published';
  
  // Response events
  static RESPONSE_CREATED = 'response:created';
  static RESPONSE_UPDATED = 'response:updated';
  
  // Sync events
  static SYNC_COMPLETED = 'sync:completed';
  static SYNC_FAILED = 'sync:failed';
  
  // Dashboard events
  static DASHBOARD_REFRESH = 'dashboard:refresh';
  static STATS_UPDATED = 'stats:updated';
  
  // Analytics events
  static ANALYTICS_UPDATED = 'analytics:updated';
  static SURVEY_TRENDS_UPDATED = 'survey:trends:updated';
  static CATEGORY_DATA_UPDATED = 'category:data:updated';

  // Create a singleton instance
  private static instance: EventService;
  
  static getInstance(): EventService {
    if (!EventService.instance) {
      EventService.instance = new EventService();
    }
    return EventService.instance;
  }

  // Emit survey created event
  static emitSurveyCreated(survey: any) {
    console.log('📡 EventService: Emitting survey created event', survey.id);
    const instance = EventService.getInstance();
    instance.emit(EventService.SURVEY_CREATED, survey);
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit survey updated event
  static emitSurveyUpdated(survey: any) {
    console.log('📡 EventService: Emitting survey updated event', survey.id);
    const instance = EventService.getInstance();
    instance.emit(EventService.SURVEY_UPDATED, survey);
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit survey deleted event
  static emitSurveyDeleted(surveyId: string) {
    console.log('📡 EventService: Emitting survey deleted event', surveyId);
    const instance = EventService.getInstance();
    instance.emit(EventService.SURVEY_DELETED, surveyId);
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit survey published event
  static emitSurveyPublished(survey: any) {
    console.log('📡 EventService: Emitting survey published event', survey.id);
    const instance = EventService.getInstance();
    instance.emit(EventService.SURVEY_PUBLISHED, survey);
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit response created event
  static emitResponseCreated(response: any) {
    console.log('📡 EventService: Emitting response created event', response.id);
    const instance = EventService.getInstance();
    instance.emit(EventService.RESPONSE_CREATED, response);
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit sync completed event
  static emitSyncCompleted() {
    console.log('📡 EventService: Emitting sync completed event');
    const instance = EventService.getInstance();
    instance.emit(EventService.SYNC_COMPLETED);
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit dashboard refresh event
  static emitDashboardRefresh() {
    console.log('📡 EventService: Emitting dashboard refresh event');
    const instance = EventService.getInstance();
    instance.emit(EventService.DASHBOARD_REFRESH);
    instance.emit(EventService.STATS_UPDATED);
  }

  // Emit analytics updated event
  static emitAnalyticsUpdated(analyticsData: any) {
    console.log('📡 EventService: Emitting analytics updated event');
    // Use the singleton instance directly
    const instance = EventService.getInstance();
    instance.emit(EventService.ANALYTICS_UPDATED, analyticsData);
    instance.emit(EventService.SURVEY_TRENDS_UPDATED, analyticsData.surveyTrends);
  }

  // Emit survey trends updated event
  static emitSurveyTrendsUpdated(trendsData: any) {
    console.log('📡 EventService: Emitting survey trends updated event');
    // Use the singleton instance directly
    const instance = EventService.getInstance();
    instance.emit(EventService.SURVEY_TRENDS_UPDATED, trendsData);
  }

  // Emit category data updated event
  static emitCategoryDataUpdated(categoryData: any) {
    console.log('📡 EventService: Emitting category data updated event');
    // Use the singleton instance directly
    const instance = EventService.getInstance();
    instance.emit(EventService.CATEGORY_DATA_UPDATED, categoryData);
  }
}

// Create the singleton instance
const eventService = EventService.getInstance();

// Attach static methods to the instance for compatibility
(eventService as any).emitAnalyticsUpdated = EventService.emitAnalyticsUpdated.bind(EventService);
(eventService as any).emitSurveyCreated = EventService.emitSurveyCreated.bind(EventService);
(eventService as any).emitSurveyUpdated = EventService.emitSurveyUpdated.bind(EventService);
(eventService as any).emitSurveyDeleted = EventService.emitSurveyDeleted.bind(EventService);
(eventService as any).emitSurveyPublished = EventService.emitSurveyPublished.bind(EventService);
(eventService as any).emitResponseCreated = EventService.emitResponseCreated.bind(EventService);
(eventService as any).emitSyncCompleted = EventService.emitSyncCompleted.bind(EventService);
(eventService as any).emitDashboardRefresh = EventService.emitDashboardRefresh.bind(EventService);
(eventService as any).emitSurveyTrendsUpdated = EventService.emitSurveyTrendsUpdated.bind(EventService);
(eventService as any).emitCategoryDataUpdated = EventService.emitCategoryDataUpdated.bind(EventService);

// Attach static properties to the instance for compatibility
(eventService as any).DASHBOARD_REFRESH = EventService.DASHBOARD_REFRESH;
(eventService as any).STATS_UPDATED = EventService.STATS_UPDATED;
(eventService as any).SURVEY_CREATED = EventService.SURVEY_CREATED;
(eventService as any).SURVEY_UPDATED = EventService.SURVEY_UPDATED;
(eventService as any).SURVEY_DELETED = EventService.SURVEY_DELETED;
(eventService as any).SURVEY_PUBLISHED = EventService.SURVEY_PUBLISHED;
(eventService as any).RESPONSE_CREATED = EventService.RESPONSE_CREATED;
(eventService as any).SYNC_COMPLETED = EventService.SYNC_COMPLETED;
(eventService as any).ANALYTICS_UPDATED = EventService.ANALYTICS_UPDATED;
(eventService as any).SURVEY_TRENDS_UPDATED = EventService.SURVEY_TRENDS_UPDATED;
(eventService as any).CATEGORY_DATA_UPDATED = EventService.CATEGORY_DATA_UPDATED;

export default eventService;
