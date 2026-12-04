/*
 * File:        app/page.tsx
 * Author:      jerry
 * Date:        2026-11-30
 * Description: The home page of the Movie Picks app, shown at "/". It takes
 *              no input of its own. Its only processing is to render the
 *              MovieList component, which loads the movies, shows the submit
 *              form and handles accepting and withdrawing movies. The output
 *              is the main content of the page, which the root layout wraps
 *              with the shared header and footer.
 */
import { MovieList } from "@/components/MovieList";

// Home page component: displays the movie list and submit form
const Home = () => {
  return <MovieList />;
};

export default Home;
