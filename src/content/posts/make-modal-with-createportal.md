---
title: 리액트로 모달 컴포넌트 제작
description: createPortal을 사용해서 모달 컴포넌트 제작하기
date: 2026-01-16
tag: React
---

![취소와 변경하기 버튼이 있는 모달](./images/make-modal-with-createportal/01.webp)

## createPortal?

createPortal은 컴포넌트를 DOM의 다른 부분으로 렌더링 할 수 있도록 하는 함수입니다.

```js
createPortal(children, domNode, key?)
```

위의 코드처럼 다른 부분으로 이동시킬 `children`, 배치되는 곳을 나타내는 `domNode`, 그리고 선택 옵션으로 portal의 고유한 키를 지정해주는 `key` 옵션이 있습니다.

### createPortal 사용 이유

리액트는 부모, 자식 형태로 렌더링하기 때문에 부모에서 적용된 스타일링이 자식에게 영향을 줄 수 있습니다. 이를 createPortal 사용을 통해서 모달을 화면의 최상단에 위치하고, 독립된 형태로 렌더링 하여 문제를 해결할 수 있습니다.

## 사용하기

실제 사용하는 방법은 다음과 같습니다.

```tsx
return createPortal(
  <p>모달입니다</p>,
  document.body
);
```

`<p>`태그로 작성된 요소를 `<body>`태그 안에 넣게됩니다.

`<body>`태그 안에 직접 넣는 것이 싫다면 프로젝트의 루트 부분에 따로 `<div id="id">`로 원하는 id의 요소 안으로 이동시킬 수 있습니다.

```tsx
// RootLayout
return (
  <html>
    <body>
      <div id="modal-root"></div>
    </body>
  </html>
);

// Modal
return createPortal(
  <p>모달입니다</p>,
  document.getElementById("modal-root")
);
```

`getElementById()`로 가져온 `<div>`요소를 모달의 요소와 **치환 하는 것이 아니라** 각각의 `child div`로 `createPortal`요소가 생기게 됩니다.

만약 치환하는 방식이었다면 이미 다른 모달이 열려 있을 경우에 문제가 발생할 수도 있기 때문에 `children`이 추가되는 방식으로 더 안전하게 접근할 수 있습니다.

## \<dialog>

HTML 요소 중 `<dialog>`라는 태그가 있습니다. 해당 태그는 모달을 `open` 속성, `showModal()` 함수 사용 방식 중 어떤 방법을 사용하는지에 따라 동작이 달라집니다.

`<dialog open>`방식으로 표출되면 비모달 방식으로 동작하게 됩니다. 뒷 배경이 어둡게 표출되는 `backdrop`도 생기지 않습니다.

따라서 모달 요소로 표출하기 위해서는 `showModal()`함수를 사용합니다.

해당 함수를 사용하면 `backdrop`이 표출되고 `ESC`키를 누르는 동작으로 모달창을 닫히게 할 수 있습니다. 이제 `createPortal`과 `<dialog>`를 사용해서 모달을 간편하게 제작할 수 있습니다.

```tsx
const Modal = ({ ref, className, onCancel, children }: ModalProps) => {
  return createPortal(
    <dialog
      className={cn(
        "open:flex flex-col gap-6 bg-white",
        "rounded-2xl border border-gray-200",
        "shadow-[0_16px_32px_-4px_rgba(12,12,13,0.1)]",
        className
      )}
      ref={ref}
      onCancel={onCancel}
    >
      {children}
    </dialog>,
    document.body
  );
};
```

닫힌 `<dialog>`는 원래 화면에 보이지 않지만, `flex`를 그대로 넣으면 닫혀 있어도 보이게 됩니다. 그래서 열렸을 때만 적용되는 `open:flex`를 사용합니다.

---

> [dialog - MDN](https://developer.mozilla.org/ko/docs/Web/HTML/Reference/Elements/dialog)
> 
> [모달 만들 때 왜 createPortal 쓰세요? - keemsebin](https://velog.io/@keemsebin/%EB%AA%A8%EB%8B%AC-%EB%A7%8C%EB%93%A4-%EB%95%8C-%EC%99%9C-createPortal-%EC%93%B0%EC%84%B8%EC%9A%94)
> 
> [createPortal - react](https://ko.react.dev/reference/react-dom/createPortal)
