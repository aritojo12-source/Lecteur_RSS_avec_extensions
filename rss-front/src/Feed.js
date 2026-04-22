const Feed = ({title, link, date }) =>{
    let formatted = {day: "numeric", month: "long", years: "numeric"}
    let articlesDate = new Date(date).toLocaleDateString("en-GB", formatted)
    return (
        <>
        <a href={link} target="_blank" rel="noopener noreferrer" className="hover:opacity-70 hover:text-orange-500">
        <h3 className="text-xl mb-1 underline decoration-blue-400">{title}</h3>
        <p>{articlesDate}</p>
        </a>

        </>
    )
}

export default Feed;