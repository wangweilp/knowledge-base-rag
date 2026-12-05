import { NextBanner } from './banner';
import { Recents } from './recents';
import { Templates } from './templates';

const Home = () => {
  return (
    <div className="size-full overflow-y-auto bg-bg-component">
      <article className="mx-auto w-full max-w-screen-2xl space-y-8 px-4 py-6 sm:px-7 sm:py-8 xl:space-y-10 xl:px-10">
        <NextBanner />
        <Recents />
        <Templates />
      </article>
    </div>
  );
};

export default Home;
