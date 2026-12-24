---
title: 메타데이터 최적화
description: Next.js 동적 메타데이터로 인해 생긴 문제와 해결 방안 알아보기
date: 2026-01-21
tag: Next.js
---

## 발단

팀 프로젝트 진행 후 QA를 진행하면서 제가 제작했던 목록 페이지에서 메뉴를 클릭하고 나서 할 일 목록 리스트가 표출될 때까지의 시간이 뭔가 버벅인다는 느낌이 들어 원인 파악을 해봤습니다. 여러 방면으로 문제를 찾다가 확인하게 된 것이 `RSC Payload` 입니다.

RSC Payload는 **Server Components의 렌더링 결과, Client components가 렌더링 되어야 할 위치와 해당 JavaScript 파일에 대한 참조**, **Server Components에서 Client Components로 전달된 모든 props**를 담은, React Server Components 트리의 간결한 표현입니다. RSC payload의 내용을 확인하고 싶다면 [RSC Parser](https://rsc-parser.vercel.app/)에서 확인할 수 있습니다.

개발자 도구를 통해 RSC Payload를 가져오는 시간을 측정해보니

![바꾸기 전 Content Download 시간](./images/metadata-optimization/01.png)

Content Download 시간이 서버 응답을 기다린 시간과 거의 동일하거나 더 오래 걸리는 것을 확인하였습니다. 서버의 첫 응답은 왔지만 RSC Payload를 끝까지 받는 시간이 길어져 목록이 느리게 표출된 것이었습니다.

왜 이렇게 Content Download의 시간이 늘어나게 됐는지 원인을 찾아보니 Server Component로 실행되는 부분인 `generateMetadata` 함수에 작성한 로직이 원인이었습니다. `generateMetadata` 함수는 SEO를 위해 생성할 메타데이터를 동적으로 생성하는 함수로, 서버 컴포넌트에서만 실행됩니다.

목록별 메타데이터와 브라우저 탭의 `title`을 변경하기 위해 해당 함수를 사용했는데, 두 개의 페이지에 대한 메타데이터를 생성하는 문제와 더불어 메타데이터 생성을 위한 API가 업무 목록의 제목 뿐만 아니라 포함되어있는 리스트를 전부 가져오고 있는 것을 확인했습니다.

```js
// 데이터 예시
{
// 제목만 필요한데...
 taskTitle: "개발",
// 할 일 목록을 전부 불러옴
 tasks: [
  "스켈레톤 UI 제작",
  "성능 테스트",
  ...      
  ]
}
```

Next.js는 15.2부터 화면을 먼저 보내고 메타데이터는 준비되는 대로 이어서 보냅니다. 그래서 이 API들의 응답을 기다리는 동안 RSC Payload의 전송이 끝나지 않아 Content Download 시간이 증가한 것으로 보입니다.

## 메타데이터 생성 방식 변경

이 문제를 해결하기 위해 제일 먼저 생각하게 된 방법은 간단하게 동적으로 생성하는 메타데이터를 정적으로 변경하는 방법입니다. 기존 page.tsx 파일에 작성했던 동적 메타데이터를 layout.tsx 파일에 정적 메타데이터로 변경했습니다.

```ts
export const metadata: Metadata = {
  title: '할 일 목록',
  description: '할 일을 확인할 수 있습니다.',
};
```

![바꾼 뒤 줄어든 Content Download 시간](./images/metadata-optimization/02.png)

변경 후에 Content Download 시간이 크게 줄어든 것을 확인할 수 있습니다.

하지만 이 방법은 선언되어있는 정보만 메타데이터로 만들어지기 때문에 각 페이지마다 메타데이터를 설정할 수 없습니다.

## fetch 캐싱 이용하기

프로젝트를 진행할 때에는 위의 방법으로 최적화했지만, 이후에 코드를 다시 살펴보며 괜찮을 것 같다고 생각한 다른 두 가지 방법도 시도해보았습니다.

Next.js의 fetch 메서드는 `cache` 옵션을 통해 캐싱을 할 수 있습니다. 이 기능을 활용하면 메타데이터 생성을 위해 가져오는 정보들을 캐싱하여 목록 표출의 시간을 줄일 수 있을 것이라고 생각했습니다.

메타데이터를 생성하기 위한 두 개의 fetch 호출에 대해 `cache` 옵션을 적용한 후 확인해보았습니다.

```ts
const fetchTaskList = async (groupId: number, taskListId: number, token: string) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/groups/${groupId}/task-lists/${taskListId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        cache: 'force-cache',
      },
    );

    return response.json();
  } catch (error) {
    throw error;
  }
};
```

![첫 데이터 페칭의 네트워크 시간](./images/metadata-optimization/03.png)
*첫 데이터 페칭*

![캐싱된 두 번째 페칭의 네트워크 시간](./images/metadata-optimization/04.png)
*두 번째 페칭*

이렇게 캐싱을 적용하면 첫 번째 데이터 페칭에서는 캐싱된 데이터가 없기 때문에 Content Download 시간이 좀 걸리지만, 그 이후의 페칭은 캐싱된 데이터를 사용하기 때문에 Content Download 시간이 줄어들었습니다. 결국 이 방법도 처음 한 번 데이터 페칭이 느리고, 목록이 수정되면 캐시도 함께 갱신해주어야 한다는 단점이 존재합니다.

## 클라이언트에서 처리하기

마지막으로 알아보게 된 방법입니다. 제가 진행했던 프로젝트에서 참고한 Notion 웹 페이지를 개발자 도구로 `meta` 태그들을 확인해보았습니다.

![노션에서 페이지를 옮길 때 title만 바뀌는 모습](./images/metadata-optimization/05.gif)
*노션의 title 변경 확인*

위처럼 기본으로 설정된 SEO를 그대로 사용하면서 `title`만 변경되는 모습을 확인할 수 있었습니다. 이걸 보면서 이전의 단점이라고 생각했던 업무마다 브라우저의 탭 제목이 변경되지 않는 문제, RSC Payload 다운로드로 인한 문제를 해결할 수 있겠다는 생각이 들어 적용해보기로 했습니다.

업무 목록 페이지에서는 "업무 목록"이라는 탭의 타이틀로 표출하고, 상세 페이지를 표출한 상태에서는 해당 업무의 제목으로 설정하겠습니다.

```ts
const {
  data: taskDetailData,
  isPending,
  isError,
} = useGetTaskDetail(groupId, taskListId, taskId);

useEffect(() => {
  if (!taskDetailData) return;
  document.title = `${taskDetailData.name} | Coworkers`;
}, [taskDetailData]);
```

이렇게 작성하면 데이터 페칭이 끝난 후 탭의 타이틀을 업무 이름으로 변경하게 됩니다.

![업무를 열면 탭의 title이 업무 이름으로 바뀌는 모습](./images/metadata-optimization/06.gif)

업무 페이지는 로그인해야 볼 수 있어 검색에 노출될 필요가 없습니다. 그래서 세 가지 방법 중 최종적으로 클라이언트에서 탭 제목만 바꾸는 이 방식을 선택해서 적용하게 되었습니다.
