/* /coffee/5.svg: that coffee's notes as a repeating pattern, used as a CSS mask. */
import type { APIRoute } from "astro";
import coffees, { type Coffee } from "../../data/coffee";
import { notesPattern } from "../../data/notes";

export const getStaticPaths = () =>
  coffees.map((coffee) => ({
    params: { id: String(coffee.id) },
    props: { coffee },
  }));

export const GET: APIRoute<{ coffee: Coffee }> = ({ props }) =>
  new Response(notesPattern(props.coffee), {
    headers: { "Content-Type": "image/svg+xml" },
  });
