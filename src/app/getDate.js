
const getDate = () => {
    const date = new Date(); 
    const day = date.getDate()
    const month = String(date.getMonth() + 1).padStart(2, '0'); 
    const year = date.getFullYear();
    const result = `${day}.${month}.${year}`;
    return result
}

export default getDate
