import { memo, useCallback, useContext, useState } from 'react';
import { TodoDispatchContext } from '../contexts/context';
function TodoForm() {
    const { addTodo } = useContext(TodoDispatchContext);
    const [text, setText] = useState('');
    const onAdd = useCallback(() => {
        const content = text.trim();
        if(!content) return; 

        const newTodo = {
            id: new Date().getTime(),
            content
        }
        addTodo(newTodo);
    }, [addTodo, text]);
    return(
        <>
            <input value={text} onChange={e=> setText(e.target.value)} />
            <button onClick={onAdd}>ADD</button>
        </>
    )
}

export default memo(TodoForm);