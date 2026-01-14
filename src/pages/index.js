import { useRouter } from "next/router";

export default function Home({ characters, page, hasNextPage, error }) {
  const router = useRouter();
  const handleShowMore = () => {
    router.push(`/?page=${page + 1}`);
  };

  return (
    <div className="flex flex-col items-center justify-center p-5">
      <h1 className="text-2xl">Rick & Morty Characters</h1>

      {error && (
        <div className="mt-5 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <p>Error: {error}</p>
        </div>
      )}

      <div className="flex flex-col justify-center items-center mt-10">
        {characters.length === 0 && !error ? (
          <p className="text-gray-500">No characters found</p>
        ) : (
          characters.map((char) => (
            <div key={char.id}>
              <h4 className="mt-1">{char.name}</h4>
            </div>
          ))
        )}
      </div>

      {hasNextPage && (
        <button
          onClick={handleShowMore}
          className="cursor-pointer bg-green-800 text-white p-3 mt-5 rounded-xl hover:bg-green-900 transition-colors"
        >
          Show More
        </button>
      )}
    </div>
  );
}


export async function getServerSideProps(context) {
  const page = Number(context.query.page) || 1;

  try {
    if (!process.env.BASE_URL) {
      throw new Error('BASE_URL environment variable is not set');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(
      `${process.env.BASE_URL}?page=${page}`,
      {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`API request failed with status ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();

    if (!data || !Array.isArray(data.results)) {
      throw new Error('Invalid API response structure');
    }

    const characters = data.results
      .filter((res) => res && res.id && res.name)
      .map((res) => ({
        id: res.id,
        name: res.name,
      }));

    return {
      props: {
        characters,
        page,
        hasNextPage: data.info?.next !== null && data.info?.next !== undefined,
      },
    };
  } catch (error) {
    console.error('Error fetching characters:', error);

    return {
      props: {
        characters: [],
        page,
        hasNextPage: false,
        error: error.message || 'Failed to fetch characters',
      },
    };
  }
}


