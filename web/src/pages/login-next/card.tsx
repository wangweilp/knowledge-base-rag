import React, { createContext } from 'react';
import './index.less';

export const FlipFaceContext = createContext<'front' | 'back'>('front');

type IProps = {
  children: React.ReactNode;
  isLoginPage: boolean;
};
const FlipCard3D = (props: IProps) => {
  const { children, isLoginPage } = props;
  const isFlipped = !isLoginPage;
  const isBackfaceVisibilitySupported = () => {
    return (
      CSS.supports('backface-visibility', 'hidden') ||
      CSS.supports('-webkit-backface-visibility', 'hidden') ||
      CSS.supports('-moz-backface-visibility', 'hidden') ||
      CSS.supports('-ms-backface-visibility', 'hidden')
    );
  };
  return (
    <>
      {isBackfaceVisibilitySupported() && (
        <div className="w-full min-w-0 perspective-1000">
          <div
            className={`grid w-full min-w-0 transition-transform transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
          >
            {/* Front Face */}
            <div
              className="col-start-1 row-start-1 min-w-0 backface-hidden rotate-y-0"
              aria-hidden={isFlipped}
              {...(isFlipped
                ? { inert: '' }
                : { 'data-testid': 'auth-card-active' })}
            >
              <FlipFaceContext.Provider value="front">
                {children}
              </FlipFaceContext.Provider>
            </div>

            {/* Back Face */}
            <div
              className="col-start-1 row-start-1 min-w-0 backface-hidden rotate-y-180"
              aria-hidden={!isFlipped}
              {...(isFlipped
                ? { 'data-testid': 'auth-card-active' }
                : { inert: '' })}
            >
              <FlipFaceContext.Provider value="back">
                {children}
              </FlipFaceContext.Provider>
            </div>
          </div>
        </div>
      )}
      {!isBackfaceVisibilitySupported() && (
        <div className="w-full min-w-0" data-testid="auth-card-active">
          <FlipFaceContext.Provider value={isFlipped ? 'back' : 'front'}>
            {children}
          </FlipFaceContext.Provider>
        </div>
      )}
    </>
  );
};

export default FlipCard3D;
