import { useRouter } from "next/router";

export default function Home({ characters, page, hasNextPage }) {
  const router = useRouter();
  const handleShowMore = () => {
    router.push(`/?page=${page + 1}`);
  };

  console.log(characters)
  return (
    <div className="flex flex-col items-center justify-center p-5">
      <h1 className="text-2xl">Rick & Morty Characters</h1>

      <div className="flex flex-col justify-center items-center mt-10">
        {characters.map((char) => (
          <div key={char.id} >
            <h4 className="mt-1">{char.name}</h4>
          </div>
        ))}
      </div>

      {hasNextPage && (
        <button
          onClick={handleShowMore}
          className="cursor-pointer bg-green-800 text-white p-3 mt-5 rounded-xl"
        >
          Show More
        </button>
      )}
    </div>
  );
}


export async function getServerSideProps(context) {
  const page = Number(context.query.page) || 1;

  const res = await fetch(
    `${process.env.BASE_URL}?page=${page}`
  );

  const data = await res.json();

  return {
    props: {
      characters: data.results.map((res) => {
        return { id: res.id, name: res.name }
      }),
      page,
      hasNextPage: data.info.next !== null
    }
  };
}

