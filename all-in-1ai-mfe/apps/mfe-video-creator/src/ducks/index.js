import { createStore, applyMiddleware, compose } from 'redux';
import createSagaMiddleware from 'redux-saga';
// Placeholder reducer — will be replaced when ai-video ducks are migrated
const rootReducer = (state = {}) => state;
const sagaMiddleware = createSagaMiddleware();
const composeEnhancers = (process.env.NODE_ENV !== 'production' &&
    typeof window !== 'undefined' &&
    window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) ||
    compose;
export const store = createStore(rootReducer, composeEnhancers(applyMiddleware(sagaMiddleware)));
//# sourceMappingURL=index.js.map