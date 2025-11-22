def test_crud(client):
    r = client.post('/tasks/1/comments', json={'author':'A','content':'Hi'})
    assert r.status_code == 201
    cid = r.get_json()['id']

    assert client.get('/tasks/1/comments').status_code == 200
    assert client.get(f'/tasks/1/comments/{cid}').status_code == 200

    r = client.put(f'/tasks/1/comments/{cid}', json={'content':'Updated'})
    assert r.status_code == 200

    r = client.delete(f'/tasks/1/comments/{cid}')
    assert r.status_code == 204