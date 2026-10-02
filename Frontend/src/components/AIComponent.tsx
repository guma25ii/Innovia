import { useEffect, useState } from 'react'
import './Css/AIComponent.css'
import { useRef } from 'react'
import t800 from '../assets/T-800.jpg'


type Role = "You" | "Marvin"


type Answer = {
  sender: Role,
  text: string,
}
function AIComponent() {




  const [userInput, setUserInput] = useState<string>("");
  const [messages, setMessages] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const ref = useRef<HTMLLIElement>(null);




  //När ett nytt meddelande skrivs så hoppar scroller ner till början på det nya meddelandet med UseRef
  //Här är beroendet satt på messages då det uppdateras via You eller Marvin
    useEffect(()=> {
      ref.current?.scrollIntoView({behavior: 'smooth'});
      

  },[messages])



  async function handleSubmit (e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();

    try {
        const myMessage: Answer = {
        sender: "You",
        text: userInput
      }
    //messages är den gamla listan och theMessage är objectet som läggs till i listan
    const newMessages = [...messages, myMessage]
    setMessages(newMessages)
    setUserInput("");
    setIsLoading(true);
      const response = await fetch("http://localhost:5109/api/chat", {
        method: "POST",
        headers: {"content-Type": "application/json"},
        body: JSON.stringify({messages: newMessages }),
      });
      if(!response.ok){
        throw new Error("failed response")
      }
      const data = await response.json();
      console.log(data);

      //AI svaret skapas här
      const theAnswer: Answer = {
        sender: "Marvin",
        text: data.reply,
      }
      setMessages((prev) =>[...prev, theAnswer])
    }
    catch(err){
      console.log(err);
    }finally{
      setIsLoading(false);
    }
  }


  return (
    <div className='AiContainer'>
      <div className='chatBox'>
        <ul>
          <li> <img src={t800} alt="AI" className='t800'/> Hej hjärtat! Har du ätit frukost idag? Bra. Vad kan mamma hjälpa dig med, ska du boka ett rum eller har du en fråga?</li>
          {messages.map((message, index)=> (
          <li key={index} className={message.sender} ref={index === messages.length -1 ? ref : null}>{message.text}</li>
        ))}
        {isLoading && <li className='Marvin typing'><span>.</span><span>.</span><span>.</span></li>}
        </ul>
      </div>
      <form onSubmit={handleSubmit} className='inputContainer'>
        <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)}/>
        <button type='submit' className='sendBtn' disabled={isLoading}>Send</button>
      </form>
    </div>
  )
}

export default AIComponent;
